package com.vijayit.controller;

import jakarta.servlet.http.HttpSession;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.*;
import org.springframework.core.io.ClassPathResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/hospital")
@CrossOrigin(origins="http://localhost:5173", allowCredentials="true")
public class HospitalController {
    private final JdbcTemplate db;

    public HospitalController(JdbcTemplate db) {
        this.db = db;
        new ResourceDatabasePopulator(new ClassPathResource("hospital.sql")).execute(db.getDataSource());
    }

    private String admin(HttpSession session) {
        String id = (String)session.getAttribute("adminId");
        if (id == null || db.queryForObject("SELECT COUNT(*) FROM doctors WHERE docid=? AND role='admin'", Integer.class,id) != 1)
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return id;
    }

    @GetMapping("/schedule")
    public List<Map<String,Object>> schedule(HttpSession session) {
        String id = (String)session.getAttribute("doctorId");
        if (id == null) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        return db.queryForList("""
            SELECT a.slot, p.name, a.patient, a.reason FROM hm_appointments a
            JOIN hm_patients p ON p.id=a.patient JOIN doctors d ON d.docid=a.doctor
            WHERE a.doctor=? AND d.role='doctor' AND a.status='Booked' ORDER BY a.slot
            """,id);
    }

    @GetMapping
    public Map<String,Object> dashboard(HttpSession session) {
        admin(session);
        Map<String,Object> data = new LinkedHashMap<>();
        for (String table : List.of("patients","appointments","records","invoices","payments","pharmacy","movements","beds","stays","labs"))
            data.put(table, db.queryForList("SELECT * FROM hm_" + table + " ORDER BY id DESC"));
        data.put("doctors",db.queryForList("SELECT docid AS id,docname AS name FROM doctors WHERE role='doctor' ORDER BY docname"));
        return data;
    }

    private static void check(boolean ok, String message) {
        if (!ok) throw new IllegalArgumentException(message);
    }

    private static String field(Map<String,String> input,String key,int max) {
        String value = Objects.toString(input.get(key),"").strip();
        check(!value.isEmpty() && value.length()<=max,"Check the " + key + " field.");
        return value;
    }

    private static long id(Map<String,String> input,String key) {
        return Long.parseLong(field(input,key,18));
    }

    private static BigDecimal amount(Map<String,String> input) {
        String value = field(input,"amount",13);
        check(value.matches("[0-9]{1,10}([.][0-9]{1,2})?") && new BigDecimal(value).signum()>0,"Enter a positive amount with up to two decimal places.");
        return new BigDecimal(value);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ResponseEntity<String> conflict() {
        return ResponseEntity.status(409).body("Duplicate or unavailable entry. Check the slot, stock, bed or patient.");
    }

    @ExceptionHandler({IllegalArgumentException.class,DateTimeParseException.class})
    ResponseEntity<String> invalid(Exception ex) {
        return ResponseEntity.badRequest().body(ex.getClass()==IllegalArgumentException.class ? ex.getMessage() : "Check the number or date.");
    }

    @PostMapping("/{action}")
    @Transactional
    public void change(@PathVariable String action,@RequestBody Map<String,String> body,HttpSession session) {
        String author = admin(session);
        Long patient = body.containsKey("patient") ? id(body,"patient") : null;
        Long target = body.containsKey("id") ? id(body,"id") : null;
        int changed = switch(action) {
            case "patients" -> {
                LocalDate dob = LocalDate.parse(field(body,"dob",10));
                check(!dob.isAfter(LocalDate.now()),"Birth date cannot be in the future.");
                String phone = field(body,"phone",30);
                check(phone.matches("[+0-9 ()-]{7,30}") && phone.replaceAll("[^0-9]","").length()>=7,"Enter a valid phone number.");
                yield db.update("INSERT INTO hm_patients(name,dob,phone) VALUES(?,?,?)",field(body,"name",120),dob,phone);
            }
            case "appointments" -> {
                LocalDateTime slot = LocalDateTime.parse(field(body,"slot",16));
                check(slot.isAfter(LocalDateTime.now()),"Choose a future appointment.");
                yield db.update("""
                    INSERT INTO hm_appointments(patient,doctor,clinician,slot,reason)
                    SELECT ?,docid,docname,?,? FROM doctors WHERE docid=? AND role='doctor'
                    """,patient,slot,field(body,"reason",255),field(body,"doctor",255));
            }
            case "complete","cancel" -> db.update("UPDATE hm_appointments SET status=? WHERE id=? AND status='Booked'",
                action.equals("complete")?"Completed":"Cancelled",target);
            case "records" -> db.update("INSERT INTO hm_records(patient,diagnosis,notes,author) VALUES(?,?,?,?)",
                patient,field(body,"diagnosis",255),field(body,"notes",8000),author);
            case "invoices" -> db.update("INSERT INTO hm_invoices(patient,service,amount) VALUES(?,?,?)",patient,field(body,"service",255),amount(body));
            case "pay" -> {
                BigDecimal value = amount(body);
                String method = field(body,"method",30);
                check(List.of("Cash","Card","UPI","Transfer").contains(method),"Choose a payment method.");
                check(db.update("UPDATE hm_invoices SET paid=paid+? WHERE id=? AND amount-paid>=?",value,target,value)==1,"Payment exceeds the outstanding balance.");
                yield db.update("INSERT INTO hm_payments(invoice,amount,method) VALUES(?,?,?)",target,value,method);
            }
            case "pharmacy" -> db.update("INSERT INTO hm_pharmacy(medicine,stock) VALUES(?,0)",field(body,"medicine",150));
            case "receive","dispense" -> {
                int qty = Integer.parseInt(field(body,"quantity",8));
                check(qty>0,"Enter a positive quantity.");
                if (action.equals("dispense")) {
                    check(patient!=null,"Choose a patient.");
                    qty = -qty;
                } else patient = null;
                check(db.update("UPDATE hm_pharmacy SET stock=stock+? WHERE id=? AND stock+?>=0",qty,target,qty)==1,"Insufficient stock.");
                yield db.update("INSERT INTO hm_movements(item,patient,quantity) VALUES(?,?,?)",target,patient,qty);
            }
            case "beds" -> db.update("INSERT INTO hm_beds(ward,bed) VALUES(?,?)",field(body,"ward",100),field(body,"bed",50));
            case "admit" -> db.update("INSERT INTO hm_stays(room,patient) VALUES(?,?)",target,patient);
            case "discharge" -> db.update("UPDATE hm_stays SET discharged=NOW() WHERE id=? AND discharged IS NULL",target);
            case "labs" -> db.update("INSERT INTO hm_labs(patient,test) VALUES(?,?)",patient,field(body,"test",255));
            case "report" -> db.update("UPDATE hm_labs SET result=?,reported=NOW() WHERE id=? AND result IS NULL",field(body,"result",8000),target);
            default -> 0;
        };
        check(changed==1,"Entry unavailable. Refresh and try again.");
    }
}
