package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/evaluations")
@CrossOrigin(origins = "*")
public class EvaluationController {

    @GetMapping
    public List<Map<String, Object>> getEvaluations() {

        return List.of(
                Map.of("id",1,"employee","John","score",90),
                Map.of("id",2,"employee","Alice","score",85)
        );
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}