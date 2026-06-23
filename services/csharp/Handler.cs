// services/csharp/Handler.cs — .NET backend. DELIBERATELY VULNERABLE TEST FIXTURE.
using System;
using System.Data.SqlClient;
using System.Diagnostics;
using System.IO;
using System.Xml;
using System.Security.Cryptography;
using System.Runtime.Serialization.Formatters.Binary;
using System.DirectoryServices;

public class Handler {
    const string ConnPassword = "Server=db;User Id=sa;Password=Sa_Pa55word!;"; // VULN(hardcoded-secret)
    const string ApiKey = "AKIAIOSFODNN7EXAMPLE";                              // VULN(hardcoded-secret)

    // VULN(sql-injection): SqlCommand with concatenated input
    public SqlDataReader GetUser(SqlConnection c, string id) {
        var cmd = new SqlCommand("SELECT * FROM users WHERE id = " + id, c);   // VULN(sqli)
        return cmd.ExecuteReader();
    }

    // VULN(command-injection): Process.Start via cmd /c with user input
    public void Ping(string host) {
        Process.Start("cmd.exe", "/c ping " + host);                          // VULN(command-injection)
    }

    // VULN(insecure-deserialization): BinaryFormatter on untrusted stream
    public object Load(Stream s) {
        return new BinaryFormatter().Deserialize(s);                          // VULN(binaryformatter-rce)
    }

    // VULN(xxe): XmlDocument with DtdProcessing enabled
    public XmlDocument Parse(string xml) {
        var doc = new XmlDocument();
        doc.XmlResolver = new XmlUrlResolver();                               // VULN(xxe)
        doc.LoadXml(xml);
        return doc;
    }

    // VULN(weak-crypto): MD5 + DES
    public byte[] Hash(byte[] d) => MD5.Create().ComputeHash(d);              // VULN(md5)
    public ICryptoTransform Cipher() => DES.Create().CreateEncryptor();        // VULN(des)

    // VULN(path-traversal): user filename joined into a path
    public string Read(string name) => File.ReadAllText("C:\\data\\" + name); // VULN(path-traversal)

    // VULN(ssrf): WebRequest to user-supplied URL
    public void Fetch(string url) {
        System.Net.WebRequest.Create(url).GetResponse();                      // VULN(ssrf)
    }

    // VULN(ldap-injection): filter from user input
    public void Search(string u) {
        new DirectorySearcher("(uid=" + u + ")").FindOne();                   // VULN(ldap-injection)
    }

    // VULN(xpath-injection): XPath built from user input
    public object XPath(XmlDocument doc, string u) {
        return doc.SelectSingleNode("//user[name='" + u + "']");              // VULN(xpath-injection)
    }
}
