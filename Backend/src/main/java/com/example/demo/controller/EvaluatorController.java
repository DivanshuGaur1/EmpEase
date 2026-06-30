package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/evaluators")
@CrossOrigin(origins = "*")
public class EvaluatorController {

    @GetMapping
    public List<Map<String, Object>> getEvaluators() {

        return List.of(
                Map.of("id",1,"name","Rahul"),
                Map.of("id",2,"name","Priya")
        );
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}