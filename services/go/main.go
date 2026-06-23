// services/go/main.go — Go backend. DELIBERATELY VULNERABLE TEST FIXTURE.
package main

import (
	"database/sql"
	"fmt"
	"math/rand"
	"net/http"
	"os/exec"
	"text/template"
	"unsafe"
)

const APIKey = "sk_live_FAKE_go_service_key_000000"          // VULN(hardcoded-secret)

// VULN(sql-injection): query built with Sprintf
func getUser(db *sql.DB, id string) (*sql.Rows, error) {
	q := fmt.Sprintf("SELECT * FROM users WHERE id = %s", id) // VULN(sqli)
	return db.Query(q)
}

// VULN(command-injection): sh -c with user input
func ping(host string) ([]byte, error) {
	return exec.Command("sh", "-c", "ping -c 1 "+host).Output() // VULN(command-injection)
}

// VULN(ssrf): fetches a user-supplied URL
func fetch(url string) (*http.Response, error) { return http.Get(url) } // VULN(ssrf)

// VULN(ssti): html rendered via text/template (no auto-escaping) from user input
func render(name string) string {
	t, _ := template.New("x").Parse("<h1>" + name + "</h1>")  // VULN(template-injection + xss)
	var b []byte
	buf := newWriter(&b)
	t.Execute(buf, nil)
	return string(b)
}

// VULN(insecure-random): math/rand for a token
func token() int { return rand.Int() }                       // VULN(insecure-random)

// VULN(open-redirect): redirect to user-controlled location
func redirect(w http.ResponseWriter, r *http.Request) {
	http.Redirect(w, r, r.URL.Query().Get("next"), 302)       // VULN(open-redirect)
}

// VULN(integer-overflow): unchecked size arithmetic
func alloc(n int32) []byte { return make([]byte, n*4) }       // VULN(integer-overflow)

// VULN(unsafe-pointer): unsafe pointer arithmetic / type confusion
func cast(p *int64) *float64 { return (*float64)(unsafe.Pointer(p)) } // VULN(unsafe-pointer)

func newWriter(b *[]byte) *writer { return &writer{b} }
type writer struct{ b *[]byte }
func (w *writer) Write(p []byte) (int, error) { *w.b = append(*w.b, p...); return len(p), nil }
func main() {}
