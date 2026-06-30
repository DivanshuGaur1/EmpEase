package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/tasks")
@CrossOrigin(origins = "*")
public class TaskController {

    @GetMapping
    public List<Map<String, Object>> getTasks() {

        return List.of(
                Map.of("id",1,"title","Create Dashboard","status","Completed"),
                Map.of("id",2,"title","Design Login","status","Pending")
        );
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}