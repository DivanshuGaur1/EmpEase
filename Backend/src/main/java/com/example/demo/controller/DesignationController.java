package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/designations")
@CrossOrigin(origins = "*")
public class DesignationController {

    @GetMapping
    public List<Map<String, Object>> getDesignations() {

        return List.of(
                Map.of("id",1,"title","Manager"),
                Map.of("id",2,"title","Developer"),
                Map.of("id",3,"title","HR")
        );
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}