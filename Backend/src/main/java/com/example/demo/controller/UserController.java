package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/users")
@CrossOrigin(origins = "*")
public class UserController {

    @GetMapping
    public List<Map<String, Object>> getUsers() {

        return List.of(
                Map.of(
                        "id", 1,
                        "name", "Divanshu",
                        "email", "divanshu619@gmail.com",
                        "password", "admin123",
                        "role", "ADMIN"
                )
        );
        
    }
    @PostMapping
public Map<String,Object> save(@RequestBody Map<String,Object> data){
    data.put("id",1);
    return data;
}
}