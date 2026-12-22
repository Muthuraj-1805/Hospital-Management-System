package com.vijayit;

import com.vijayit.controller.HospitalController;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@Transactional
class HospitalTests {
    @Autowired HospitalController hospital;
    @Autowired JdbcTemplate db;
    final MockHttpSession session = new MockHttpSession();
    final String tag = UUID.randomUUID().toString();
    String patient;

    @BeforeEach
    void setup() {
        db.update("INSERT INTO doctors(docid,role,declaration) VALUES(?,'admin',0)",tag);
        session.setAttribute("adminId",tag);
        hospital.change("patients",Map.of("name",tag,"dob","2000-01-01","phone","0000000000"),session);
        patient = db.queryForObject("SELECT id FROM hm_patients WHERE name=?",String.class,tag);
    }

    @Test void requiresAdmin() {
        assertThrows(ResponseStatusException.class,()->hospital.dashboard(new MockHttpSession()));
        db.update("UPDATE doctors SET role='doctor' WHERE docid=?",tag);
        assertThrows(ResponseStatusException.class,()->hospital.change("beds",Map.of("ward",tag,"bed","A"),session));
    }

    @Test void paymentLimit() {
        hospital.change("invoices",Map.of("patient",patient,"service",tag,"amount","100.25"),session);
        String id = db.queryForObject("SELECT id FROM hm_invoices WHERE patient=?",String.class,patient);
        hospital.change("pay",Map.of("id",id,"amount","50","method","Cash"),session);
        assertThrows(IllegalArgumentException.class,()->hospital.change("pay",Map.of("id",id,"amount","50.26","method","Cash"),session));
        assertEquals("50.00",db.queryForObject("SELECT paid FROM hm_invoices WHERE id=?",String.class,id));
    }

    @Test void preventsDoubleAdmission() {
        hospital.change("beds",Map.of("ward",tag,"bed","A"),session);
        hospital.change("beds",Map.of("ward",tag,"bed","B"),session);
        var beds = db.queryForList("SELECT id FROM hm_beds WHERE ward=?",String.class,tag);
        hospital.change("admit",Map.of("id",beds.get(0),"patient",patient),session);
        assertThrows(DataIntegrityViolationException.class,()->hospital.change("admit",Map.of("id",beds.get(1),"patient",patient),session));
    }

    @Test void stockLimit() {
        hospital.change("pharmacy",Map.of("medicine",tag),session);
        String id = db.queryForObject("SELECT id FROM hm_pharmacy WHERE medicine=?",String.class,tag);
        hospital.change("receive",Map.of("id",id,"quantity","5"),session);
        assertThrows(IllegalArgumentException.class,()->hospital.change("dispense",Map.of("id",id,"quantity","6","patient",patient),session));
        assertEquals(5,db.queryForObject("SELECT stock FROM hm_pharmacy WHERE id=?",Integer.class,id));
    }
}
