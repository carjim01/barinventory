import http.server 
import socketserver 
import webbrowser 
import threading 
import time 
 
PORT = 3000 
Handler = http.server.SimpleHTTPRequestHandler 
 
def open_browser(): 
    time.sleep(2) 
    webbrowser.open('http://localhost:3000/login.html') 
 
threading.Thread(target=open_browser, daemon=True).start() 
 
with socketserver.TCPServer(("", PORT), Handler) as httpd: 
    print(f"Servidor frontend ejecutándose en http://localhost:{PORT}") 
    httpd.serve_forever() 
