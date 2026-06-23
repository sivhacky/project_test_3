<?php
// services/php/api.php — PHP backend. DELIBERATELY VULNERABLE TEST FIXTURE.
$DB_PASS = "SuperSecret_DB_Pa55word!";                       // VULN(hardcoded-secret)
$conn = mysqli_connect("localhost", "root", $DB_PASS, "shop");

// VULN(sql-injection): raw concatenation of request data
$id = $_GET['id'];
$res = mysqli_query($conn, "SELECT * FROM users WHERE id = $id");   // VULN(sqli)

// VULN(command-injection)
system("host " . $_GET['domain']);                                  // VULN(command-injection)
$out = exec("nslookup " . $_GET['name']);                           // VULN(command-injection)

// VULN(code-injection): eval / assert of user input
eval($_GET['code']);                                                // VULN(eval)
assert($_GET['check']);                                             // VULN(assert-eval)

// VULN(insecure-deserialization): unserialize on user data
$obj = unserialize($_POST['data']);                                 // VULN(php-object-injection)

// VULN(lfi-rfi): user-controlled include
include($_GET['page'] . ".php");                                    // VULN(lfi-rfi)

// VULN(type-juggling): loose comparison of a token/hash
if ($_GET['token'] == "0") { grantAdmin(); }                        // VULN(type-juggling)
if (md5($_GET['p']) == "0e830400451993494058024219903391") {}       // VULN(magic-hash-type-juggling)

// VULN(weak-hash): md5 password
$hash = md5($_POST['pw']);                                          // VULN(md5)

// VULN(xxe): libxml with external entities enabled
$doc = simplexml_load_string($_POST['xml'], 'SimpleXMLElement', LIBXML_NOENT); // VULN(xxe)

// VULN(variable-overwrite): extract() over request data
extract($_GET);                                                     // VULN(extract-var-overwrite)

// VULN(unrestricted-upload): no type/extension checks
move_uploaded_file($_FILES['f']['tmp_name'], "uploads/" . $_FILES['f']['name']); // VULN(file-upload-rce)
?>
