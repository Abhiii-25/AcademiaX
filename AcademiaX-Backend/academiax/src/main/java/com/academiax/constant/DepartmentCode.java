package com.academiax.constant;

/**
 * Standard department codes used as prefixes while auto-generating
 * student roll numbers (e.g. CSE -> CS001, IT -> IT001).
 */
public enum DepartmentCode {

    CSE("CS"),
    IT("IT"),
    ECE("EC"),
    EEE("EE"),
    AIML("AI"),
    MECH("ME"),
    CIVIL("CI");

    private final String prefix;

    DepartmentCode(String prefix) {
        this.prefix = prefix;
    }

    public String getPrefix() {
        return prefix;
    }

    public static String prefixFor(String departmentName) {
        for (DepartmentCode dc : values()) {
            if (dc.name().equalsIgnoreCase(departmentName)) {
                return dc.getPrefix();
            }
        }
        // Fallback: first two letters of department name, uppercased
        String cleaned = departmentName.replaceAll("[^A-Za-z]", "");
        return cleaned.length() >= 2
                ? cleaned.substring(0, 2).toUpperCase()
                : (cleaned.toUpperCase() + "X");
    }
}
