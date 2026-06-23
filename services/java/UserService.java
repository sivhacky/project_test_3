// services/java/UserService.java — Spring-style backend. DELIBERATELY VULNERABLE.
package com.vault.svc;

import java.sql.*;
import java.io.*;
import javax.xml.parsers.*;
import org.springframework.expression.*;
import org.springframework.expression.spel.standard.SpelExpressionParser;
import javax.naming.directory.*;

public class UserService {
    static final String DB_PASS = "SuperSecret_DB_Pa55word!";        // VULN(hardcoded-secret)
    static final String JWT_SECRET = "hardcoded_jwt_secret_change_me"; // VULN(hardcoded-secret)

    // VULN(sql-injection): Statement with concatenated input
    public ResultSet getUser(Connection c, String id) throws SQLException {
        Statement st = c.createStatement();
        return st.executeQuery("SELECT * FROM users WHERE id = " + id);  // VULN(sqli)
    }

    // VULN(command-injection): Runtime.exec with user input
    public Process ping(String host) throws IOException {
        return Runtime.getRuntime().exec("ping -c 1 " + host);           // VULN(command-injection)
    }

    // VULN(insecure-deserialization): ObjectInputStream on untrusted bytes
    public Object load(byte[] data) throws Exception {
        return new ObjectInputStream(new ByteArrayInputStream(data)).readObject(); // VULN(java-deserialization)
    }

    // VULN(xxe): DocumentBuilderFactory without disabling DTD/entities
    public org.w3c.dom.Document parse(InputStream in) throws Exception {
        DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance(); // VULN(xxe)
        return dbf.newDocumentBuilder().parse(in);
    }

    // VULN(ssti / expression-injection): SpEL evaluated from user input -> RCE
    public Object eval(String expr) {
        return new SpelExpressionParser().parseExpression(expr).getValue(); // VULN(spel-injection)
    }

    // VULN(ldap-injection): filter built from user input
    public NamingEnumeration<SearchResult> search(DirContext ctx, String u) throws Exception {
        return ctx.search("dc=x", "(uid=" + u + ")", new SearchControls()); // VULN(ldap-injection)
    }

    // VULN(weak-crypto): MD5 for hashing
    public String md5(String s) throws Exception {
        java.security.MessageDigest m = java.security.MessageDigest.getInstance("MD5"); // VULN(md5)
        return new java.math.BigInteger(1, m.digest(s.getBytes())).toString(16);
    }

    // VULN(ssrf): opens a connection to a user-supplied URL
    public int fetch(String url) throws Exception {
        return ((java.net.HttpURLConnection) new java.net.URL(url).openConnection()).getResponseCode(); // VULN(ssrf)
    }

    // VULN(unsafe-reflection): instantiates a class named by the caller
    public Object make(String cls) throws Exception {
        return Class.forName(cls).newInstance();                          // VULN(unsafe-reflection)
    }
}
