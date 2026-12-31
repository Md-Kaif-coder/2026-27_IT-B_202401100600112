package com.kiet.placement.service;

import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Lightweight rule-based Skill Match Engine.
 * Normalizes student and required skills, resolves common tech aliases,
 * and returns a percentage match score plus matched/missing skill lists.
 */
@Service
public class SkillMatchService {

    private static final Map<String, String> ALIASES = Map.ofEntries(
        Map.entry("reactjs", "react"),
        Map.entry("react.js", "react"),
        Map.entry("nextjs", "next.js"),
        Map.entry("nodejs", "node.js"),
        Map.entry("node", "node.js"),
        Map.entry("expressjs", "express"),
        Map.entry("springboot", "spring boot"),
        Map.entry("spring-boot", "spring boot"),
        Map.entry("postgres", "sql"),
        Map.entry("postgresql", "sql"),
        Map.entry("mysql", "sql"),
        Map.entry("rdbms", "sql"),
        Map.entry("js", "javascript"),
        Map.entry("ts", "typescript"),
        Map.entry("py", "python"),
        Map.entry("cpp", "c++"),
        Map.entry("data structures", "dsa"),
        Map.entry("data structures and algorithms", "dsa"),
        Map.entry("algorithms", "dsa"),
        Map.entry("rest api", "rest apis"),
        Map.entry("restful apis", "rest apis"),
        Map.entry("restful api", "rest apis"),
        Map.entry("k8s", "kubernetes"),
        Map.entry("aws cloud", "aws"),
        Map.entry("ml", "machine learning"),
        Map.entry("oop", "oops"),
        Map.entry("object oriented programming", "oops"),
        Map.entry("github", "git"),
        Map.entry("tailwindcss", "tailwind css"),
        Map.entry("tailwind", "tailwind css")
    );

    public record SkillMatchResult(
        int score,
        List<String> matchedSkills,
        List<String> missingSkills
    ) {}

    public List<String> parseSkills(String rawSkills) {
        if (rawSkills == null || rawSkills.isBlank()) {
            return List.of();
        }
        Set<String> seen = new HashSet<>();
        List<String> result = new ArrayList<>();
        for (String part : rawSkills.split("[,;|\\n]")) {
            String trimmed = part.trim();
            if (!trimmed.isEmpty() && seen.add(trimmed.toLowerCase())) {
                result.add(trimmed);
            }
        }
        return result;
    }

    public SkillMatchResult computeMatch(String studentSkillsRaw, String requiredSkillsRaw) {
        List<String> requiredSkills = parseSkills(requiredSkillsRaw);
        if (requiredSkills.isEmpty()) {
            return new SkillMatchResult(100, List.of(), List.of());
        }

        List<String> studentSkills = parseSkills(studentSkillsRaw);
        Set<String> normalizedStudentSkills = new HashSet<>();
        for (String skill : studentSkills) {
            normalizedStudentSkills.add(normalize(skill));
        }

        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        for (String req : requiredSkills) {
            String normReq = normalize(req);
            boolean isMatch = normalizedStudentSkills.contains(normReq);
            if (!isMatch) {
                // Gentle partial/alias check for compound skills (e.g. "Java Spring" vs "Spring Boot")
                for (String s : normalizedStudentSkills) {
                    if ((s.length() >= 3 && normReq.length() >= 3)
                            && (s.equals(normReq) || normReq.contains(s) && s.length() >= 4 && !s.equals("java") || s.contains(normReq) && normReq.length() >= 4)) {
                        // Guard against "javascript" matching "java"
                        if ((normReq.equals("java") && s.contains("javascript")) || (s.equals("java") && normReq.contains("javascript"))) {
                            continue;
                        }
                        if ((normReq.equals("c") && (s.startsWith("c+") || s.startsWith("c#") || s.contains("css")))
                                || (s.equals("c") && !normReq.equals("c"))) {
                            continue;
                        }
                        isMatch = true;
                        break;
                    }
                }
            }

            if (isMatch) {
                matched.add(req);
            } else {
                missing.add(req);
            }
        }

        int score = (int) Math.round(((double) matched.size() / requiredSkills.size()) * 100.0);
        return new SkillMatchResult(score, matched, missing);
    }

    private String normalize(String skill) {
        String lower = skill.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " ");
        return ALIASES.getOrDefault(lower, lower);
    }
}
