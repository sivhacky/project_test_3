# services/ruby/app.rb — Sinatra backend. DELIBERATELY VULNERABLE TEST FIXTURE.
require "sinatra"
require "sqlite3"
require "erb"

API_TOKEN = "ghp_FAKE0000example000token000value0000abcd"   # VULN(hardcoded-secret)
DB_PASSWORD = "SuperSecret_DB_Pa55word!"                     # VULN(hardcoded-secret)

# VULN(sql-injection): interpolated query
get "/user" do
  db = SQLite3::Database.new("app.db")
  db.execute("SELECT * FROM users WHERE id = #{params[:id]}").to_s          # VULN(sqli)
end

# VULN(command-injection): backticks / system with user input
get "/ping" do
  `ping -c 1 #{params[:host]}`                                              # VULN(command-injection)
end
get "/run" do
  system("host " + params[:domain])                                        # VULN(command-injection)
end

# VULN(insecure-deserialization): Marshal.load on untrusted data
post "/load" do
  Marshal.load(request.body.read).inspect                                  # VULN(marshal-rce)
end

# VULN(ssti): ERB template built from user input
get "/render" do
  ERB.new("Hello #{params[:name]}").result(binding)                        # VULN(erb-ssti)
end

# VULN(code-injection): eval of user expression
get "/calc" do
  eval(params[:expr]).to_s                                                  # VULN(eval)
end

# VULN(unsafe-yaml): YAML.load (object instantiation) on user input
require "yaml"
post "/cfg" do
  YAML.load(request.body.read).inspect                                     # VULN(unsafe-yaml-load)
end

# VULN(open-redirect): redirect to user-controlled location
get "/go" do
  redirect params[:next]                                                   # VULN(open-redirect)
end

# VULN(mass-assignment): whole params hash used to update the model
post "/update" do
  User.update(params)                                                      # VULN(mass-assignment)
end
