package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/departments")
@CrossOrigin(origins = "*")
public class DepartmentController {

    @GetMapping
    public List<Map<String, Object>> getDepartments() {

        return List.of(
                Map.of("id",1,"name","Human Resource"),
                Map.of("id",2,"name","Finance"),
                Map.of("id",3,"name","IT")
        );
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}