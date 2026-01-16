---
name: Linux Production Shell Scripts
description: 当用户提出“创建bash脚本”、“自动化Linux任务”、“监控系统资源”、“备份文件”、“管理用户”或“编写生产环境shell脚本”等需求时，应使用此技能。该技能提供可直接使用的系统管理shell脚本模板。
---
# Linux 生产环境Shell脚本

## 目的

\# Linux 系统管理脚本模板集

\## 备份管理脚本
```bash
\#!/bin/bash
\# backup_manager.sh - 自动化备份脚本
BACKUP_DIR="/var/backups"
RETENTION_DAYS=30
TIMESTAMP=$(date +%Y%m%d\_%H%M%S)

\# 创建备份目录
mkdir -p ${BACKUP_DIR}/${TIMESTAMP}

\# 系统配置文件备份
tar -czf ${BACKUP_DIR}/${TIMESTAMP}/etc_backup.tar.gz /etc/

\# 数据库备份（MySQL示例）
mysqldump -u root --all-databases > ${BACKUP_DIR}/${TIMESTAMP}/mysql_full.sql 2>/dev/null

\# 清理旧备份
find ${BACKUP_DIR} -type d -mtime +${RETENTION_DAYS} -exec rm -rf {} \\;
```

\## 系统监控脚本
```bash
\#!/bin/bash
\# system_monitor.sh - 资源监控与告警
THRESHOLD_CPU=80
THRESHOLD_MEM=85
THRESHOLD_DISK=90
LOG_FILE="/var/log/system_monitor.log"

\# 获取系统指标
CPU_USAGE=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d'%' -f1)
MEM_USAGE=$(free | grep Mem | awk '{print $3/$2 \* 100.0}')
DISK_USAGE=$(df / | grep / | awk '{print $5}' | sed 's/%//g')

\# 检查并记录告警
check_threshold() {
    local metric=$1
    local value=$2
    local threshold=$3
    local name=$4
    
    if (( $(echo "$value > $threshold" | bc -l) )); then
        echo "$(date): 警告 - ${name}使用率 ${value}% 超过阈值 ${threshold}%" >> $LOG_FILE
        return 1
    fi
    return 0
}

check_threshold "CPU" $CPU_USAGE $THRESHOLD_CPU "CPU"
check_threshold "内存" $MEM_USAGE $THRESHOLD_MEM "内存"
check_threshold "磁盘" $DISK_USAGE $THRESHOLD_DISK "磁盘"
```

\## 用户管理脚本
```bash
\#!/bin/bash
\# user_manager.sh - 批量用户管理
USER_LIST="user1 user2 user3"
GROUP="developers"
LOG_FILE="/var/log/user_management.log"

create_users() {
    for USER in $USER_LIST; do
        if id "$USER" &>/dev/null; then
            echo "$(date): 用户 $USER 已存在" >> $LOG_FILE
        else
            useradd -m -s /bin/bash -G $GROUP $USER
            echo "临时密码123" | passwd --stdin $USER
            chage -d 0 $USER  # 强制首次登录修改密码
            echo "$(date): 已创建用户 $USER" >> $LOG_FILE
        fi
    done
}

lock_inactive_users() {
    \# 锁定30天未活动的用户
    for USER in $(lastlog -b 30 | awk 'NR>1 {print $1}'); do
        usermod -L $USER
        echo "$(date): 已锁定非活跃用户 $USER" >> $LOG_FILE
    done
}
```

\## 日志分析脚本
```bash
\#!/bin/bash
\# log_analyzer.sh - 安全日志分析
LOG_SOURCES="/var/log/auth.log /var/log/secure"
REPORT_FILE="/var/log/security_report\_$(date +%Y%m%d).txt"

analyze_auth_logs() {
    echo "=== 认证失败分析 ===" > $REPORT_FILE
    grep "Failed password" $LOG_SOURCES | \\
        awk '{print $1,$2,$3,$9,$11}' | \\
        sort | uniq -c | sort -rn >> $REPORT_FILE
    
    echo -e "\n=== SSH登录成功记录 ===" >> $REPORT_FILE
    grep "Accepted password" $LOG_SOURCES | tail -20 >> $REPORT_FILE
    
    echo -e "\n=== 可疑IP地址 ===" >> $REPORT_FILE
    grep "Failed password" $LOG_SOURCES | \\
        awk '{print $11}' | grep -v "invalid" | \\
        sort | uniq -c | sort -rn | head -20 >> $REPORT_FILE
}

check_brute_force() {
    \# 检测暴力破解尝试
    local threshold=10
    for ip in $(grep "Failed password" $LOG_SOURCES | awk '{print $11}' | sort | uniq); do
        count=$(grep -c "Failed password.\*$ip" $LOG_SOURCES)
        if \[ $count -gt $threshold ]; then
            echo "$(date): 检测到暴力破解尝试 - IP: $ip, 尝试次数: $count" >> $REPORT_FILE
            \# 可添加iptables封锁规则
            \# iptables -A INPUT -s $ip -j DROP
        fi
    done
}
```

\## 自动化任务脚本
```bash
\#!/bin/bash
\# automation_runner.sh - 任务调度与自动化
CONFIG_FILE="/etc/automation_tasks.conf"
LOCK_DIR="/tmp/automation_locks"

\# 确保锁目录存在
mkdir -p $LOCK_DIR

run_task() {
    local task_name=$1
    local lock_file="${LOCK_DIR}/${task_name}.lock"
    
    \# 防止重复执行
    if \[ -f $lock_file ]; then
        echo "任务 $task_name 正在运行中，跳过本次执行"
        return 1
    fi
    
    \# 创建锁文件
    touch $lock_file
    
    \# 执行任务（根据任务名调用不同函数）
    case $task_name in
        "daily_backup")
            /path/to/backup_manager.sh
            ;;
        "system_monitor")
            /path/to/system_monitor.sh
            ;;
        "log_analysis")
            /path/to/log_analyzer.sh
            ;;
        \*)
            echo "未知任务: $task_name"
            ;;
    esac
    
    \# 清理锁文件
    rm -f $lock_file
}

\# 从配置文件读取任务列表
while IFS= read -r task; do
    \[ -z "$task" ] && continue
    run_task "$task" &
done < "$CONFIG_FILE"
```

\## 使用说明

1\. \*\*权限设置\*\*：
```bash
chmod +x \*.sh
sudo chown root:root \*.sh
```

2\. \*\*定时任务配置\*\*（crontab示例）：
```bash
\# 每日凌晨备份
0 2 \* \* \* /path/to/backup_manager.sh

\# 每5分钟监控系统
\*/5 \* \* \* \* /path/to/system_monitor.sh

\# 每小时分析日志
0 \* \* \* \* /path/to/log_analyzer.sh
```

3\. \*\*安全注意事项\*\*：
\- 所有脚本应在测试环境验证后再部署到生产环境
\- 敏感信息（如数据库密码）应使用环境变量或加密存储
\- 定期审查脚本权限和日志文件
\- 关键操作前建议添加确认提示或dry-run模式

这些模板提供了基础功能框架，可根据实际需求进行扩展和定制，适用于安全运维和渗透测试环境的基础设施建设。

## 先决条件

### 所需环境

- Linux/Unix系统（bash shell）
- 任务适当权限
- 所需工具已安装（rsync、openssl等）

### 必备知识

- 基础Bash脚本编写
- Linux 文件系统结构
- 系统管理概念

## 产出与交付成果

1. **备份解决方案** - 自动化的文件与数据库备份
2. **监控脚本** 资源使用情况追踪
3. **自动化工具** - 计划任务执行
4. **安全脚本** 密码管理、加密

## 核心工作流程

### 第一阶段：文件备份脚本

**基础目录备份**

```bash
#!/bin/bash
backup_dir="/path/to/backup"
source_dir="/path/to/source"

# Create a timestamped backup of the source directory
tar -czf "$backup_dir/backup_$(date +%Y%m%d_%H%M%S).tar.gz" "$source_dir"
echo "Backup completed: backup_$(date +%Y%m%d_%H%M%S).tar.gz"
```

**远程服务器备份**

```bash
#!/bin/bash
source_dir="/path/to/source"
remote_server="user@remoteserver:/path/to/backup"

# Backup files/directories to a remote server using rsync
rsync -avz --progress "$source_dir" "$remote_server"
echo "Files backed up to remote server."
```

**备份轮换脚本**

```bash
#!/bin/bash
backup_dir="/path/to/backups"
max_backups=5

# Rotate backups by deleting the oldest if more than max_backups
while [ $(ls -1 "$backup_dir" | wc -l) -gt "$max_backups" ]; do
    oldest_backup=$(ls -1t "$backup_dir" | tail -n 1)
    rm -r "$backup_dir/$oldest_backup"
    echo "Removed old backup: $oldest_backup"
done
echo "Backup rotation completed."
```

**数据库备份脚本**

```bash
#!/bin/bash
database_name="your_database"
db_user="username"
db_pass="password"
output_file="database_backup_$(date +%Y%m%d).sql"

# Perform database backup using mysqldump
mysqldump -u "$db_user" -p"$db_pass" "$database_name" > "$output_file"
gzip "$output_file"
echo "Database backup created: $output_file.gz"
```

### 第二阶段：系统监控脚本

**CPU使用率监控器**

```bash
#!/bin/bash
threshold=90

# Monitor CPU usage and trigger alert if threshold exceeded
cpu_usage=$(top -bn1 | grep "Cpu(s)" | awk '{print $2}' | cut -d. -f1)

if [ "$cpu_usage" -gt "$threshold" ]; then
    echo "ALERT: High CPU usage detected: $cpu_usage%"
    # Add notification logic (email, slack, etc.)
    # mail -s "CPU Alert" admin@example.com <<< "CPU usage: $cpu_usage%"
fi
```

**磁盘空间监控器**

```bash
#!/bin/bash
threshold=90
partition="/dev/sda1"

# Monitor disk usage and trigger alert if threshold exceeded
disk_usage=$(df -h | grep "$partition" | awk '{print $5}' | cut -d% -f1)

if [ "$disk_usage" -gt "$threshold" ]; then
    echo "ALERT: High disk usage detected: $disk_usage%"
    # Add alert/notification logic here
fi
```

**CPU使用率记录器**

```bash
#!/bin/bash
output_file="cpu_usage_log.txt"

# Log current CPU usage to a file with timestamp
timestamp=$(date '+%Y-%m-%d %H:%M:%S')
cpu_usage=$(top -bn1 | grep 'Cpu(s)' | awk '{print $2}' | cut -d. -f1)
echo "$timestamp - CPU Usage: $cpu_usage%" >> "$output_file"
echo "CPU usage logged."
```

**系统健康检查**

```bash
#!/bin/bash
output_file="system_health_check.txt"

# Perform system health check and save results to a file
{
    echo "System Health Check - $(date)"
    echo "================================"
    echo ""
    echo "Uptime:"
    uptime
    echo ""
    echo "Load Average:"
    cat /proc/loadavg
    echo ""
    echo "Memory Usage:"
    free -h
    echo ""
    echo "Disk Usage:"
    df -h
    echo ""
    echo "Top Processes:"
    ps aux --sort=-%cpu | head -10
} > "$output_file"

echo "System health check saved to $output_file"
```

### 第三阶段：用户管理脚本

**用户账户创建**

```bash
#!/bin/bash
username="newuser"

# Check if user exists; if not, create new user
if id "$username" &>/dev/null; then
    echo "User $username already exists."
else
    useradd -m -s /bin/bash "$username"
    echo "User $username created."
    
    # Set password interactively
    passwd "$username"
fi
```

**密码过期检查器**

```bash
#!/bin/bash
output_file="password_expiry_report.txt"

# Check password expiry for users with bash shell
echo "Password Expiry Report - $(date)" > "$output_file"
echo "=================================" >> "$output_file"

IFS=$'\n'
for user in $(grep "/bin/bash" /etc/passwd | cut -d: -f1); do
    password_expires=$(chage -l "$user" 2>/dev/null | grep "Password expires" | awk -F: '{print $2}')
    echo "User: $user - Password Expires: $password_expires" >> "$output_file"
done
unset IFS

echo "Password expiry report saved to $output_file"
```

### 第四阶段：安全脚本

**密码生成器**

```bash
#!/bin/bash
length=${1:-16}

# Generate a random password
password=$(openssl rand -base64 48 | tr -dc 'a-zA-Z0-9!@#$%^&*' | head -c"$length")
echo "Generated password: $password"
```

**文件加密脚本**

```bash
#!/bin/bash
file="$1"
action="${2:-encrypt}"

if [ -z "$file" ]; then
    echo "Usage: $0 <file> [encrypt|decrypt]"
    exit 1
fi

if [ "$action" == "encrypt" ]; then
    # Encrypt file using AES-256-CBC
    openssl enc -aes-256-cbc -salt -pbkdf2 -in "$file" -out "$file.enc"
    echo "File encrypted: $file.enc"
elif [ "$action" == "decrypt" ]; then
    # Decrypt file
    output_file="${file%.enc}"
    openssl enc -aes-256-cbc -d -pbkdf2 -in "$file" -out "$output_file"
    echo "File decrypted: $output_file"
fi
```

### 第五阶段：日志分析脚本

**错误日志提取器**

```bash
#!/bin/bash
logfile="${1:-/var/log/syslog}"
output_file="error_log_$(date +%Y%m%d).txt"

# Extract lines with "ERROR" from the log file
grep -i "error\|fail\|critical" "$logfile" > "$output_file"
echo "Error log created: $output_file"
echo "Total errors found: $(wc -l < "$output_file")"
```

**Web服务器日志分析器**

```bash
#!/bin/bash
log_file="${1:-/var/log/apache2/access.log}"

echo "Web Server Log Analysis"
echo "========================"
echo ""
echo "Top 10 IP Addresses:"
awk '{print $1}' "$log_file" | sort | uniq -c | sort -rn | head -10
echo ""
echo "Top 10 Requested URLs:"
awk '{print $7}' "$log_file" | sort | uniq -c | sort -rn | head -10
echo ""
echo "HTTP Status Code Distribution:"
awk '{print $9}' "$log_file" | sort | uniq -c | sort -rn
```

### 第六阶段：网络脚本

**网络连接检查器**

```bash
#!/bin/bash
hosts=("8.8.8.8" "1.1.1.1" "google.com")

echo "Network Connectivity Check"
echo "=========================="

for host in "${hosts[@]}"; do
    if ping -c 1 -W 2 "$host" &>/dev/null; then
        echo "[UP] $host is reachable"
    else
        echo "[DOWN] $host is unreachable"
    fi
done
```

**网站正常运行时间检查器**

```bash
#!/bin/bash
websites=("https://google.com" "https://github.com")
log_file="uptime_log.txt"

echo "Website Uptime Check - $(date)" >> "$log_file"

for website in "${websites[@]}"; do
    if curl --output /dev/null --silent --head --fail --max-time 10 "$website"; then
        echo "[UP] $website is accessible" | tee -a "$log_file"
    else
        echo "[DOWN] $website is inaccessible" | tee -a "$log_file"
    fi
done
```

**网络接口信息**

```bash
#!/bin/bash
interface="${1:-eth0}"

echo "Network Interface Information: $interface"
echo "========================================="
ip addr show "$interface" 2>/dev/null || ifconfig "$interface" 2>/dev/null
echo ""
echo "Routing Table:"
ip route | grep "$interface"
```

### 第七阶段：自动化脚本

**自动化软件包安装**

```bash
#!/bin/bash
packages=("vim" "htop" "curl" "wget" "git")

echo "Installing packages..."

for package in "${packages[@]}"; do
    if dpkg -l | grep -q "^ii  $package"; then
        echo "[SKIP] $package is already installed"
    else
        sudo apt-get install -y "$package"
        echo "[INSTALLED] $package"
    fi
done

echo "Package installation completed."
```

**任务计划程序（Cron设置）**

```bash
#!/bin/bash
scheduled_task="/path/to/your_script.sh"
schedule_time="0 2 * * *"  # Run at 2 AM daily

# Add task to crontab
(crontab -l 2>/dev/null; echo "$schedule_time $scheduled_task") | crontab -
echo "Task scheduled: $schedule_time $scheduled_task"
```

**服务重启脚本**

```bash
#!/bin/bash
service_name="${1:-apache2}"

# Restart a specified service
if systemctl is-active --quiet "$service_name"; then
    echo "Restarting $service_name..."
    sudo systemctl restart "$service_name"
    echo "Service $service_name restarted."
else
    echo "Service $service_name is not running. Starting..."
    sudo systemctl start "$service_name"
    echo "Service $service_name started."
fi
```

### 第八阶段：文件操作

**目录同步**

```bash
#!/bin/bash
source_dir="/path/to/source"
destination_dir="/path/to/destination"

# Synchronize directories using rsync
rsync -avz --delete "$source_dir/" "$destination_dir/"
echo "Directories synchronized successfully."
```

**数据清理脚本**

```bash
#!/bin/bash
directory="${1:-/tmp}"
days="${2:-7}"

echo "Cleaning files older than $days days in $directory"

# Remove files older than specified days
find "$directory" -type f -mtime +"$days" -exec rm -v {} \;
echo "Cleanup completed."
```

**文件夹大小检查器**

```bash
#!/bin/bash
folder_path="${1:-.}"

echo "Folder Size Analysis: $folder_path"
echo "===================================="

# Display sizes of subdirectories sorted by size
du -sh "$folder_path"/* 2>/dev/null | sort -rh | head -20
echo ""
echo "Total size:"
du -sh "$folder_path"
```

### 第九阶段：系统信息

**系统信息收集器**

```bash
#!/bin/bash
output_file="system_info_$(hostname)_$(date +%Y%m%d).txt"

{
    echo "System Information Report"
    echo "Generated: $(date)"
    echo "========================="
    echo ""
    echo "Hostname: $(hostname)"
    echo "OS: $(uname -a)"
    echo ""
    echo "CPU Info:"
    lscpu | grep -E "Model name|CPU\(s\)|Thread"
    echo ""
    echo "Memory:"
    free -h
    echo ""
    echo "Disk Space:"
    df -h
    echo ""
    echo "Network Interfaces:"
    ip -br addr
    echo ""
    echo "Logged In Users:"
    who
} > "$output_file"

echo "System info saved to $output_file"
```

### 阶段十：Git与开发

**Git 仓库更新器**

```bash
#!/bin/bash
git_repos=("/path/to/repo1" "/path/to/repo2")

for repo in "${git_repos[@]}"; do
    if [ -d "$repo/.git" ]; then
        echo "Updating repository: $repo"
        cd "$repo"
        git fetch --all
        git pull origin "$(git branch --show-current)"
        echo "Updated: $repo"
    else
        echo "Not a git repository: $repo"
    fi
done

echo "All repositories updated."
```

**远程脚本执行**

```bash
#!/bin/bash
remote_server="${1:-user@remote-server}"
remote_script="${2:-/path/to/remote/script.sh}"

# Execute a script on a remote server via SSH
ssh "$remote_server" "bash -s" < "$remote_script"
echo "Remote script executed on $remote_server"
```

## 快速参考

### 常用脚本模式

| 模式              | 目的             |
| --------------- | -------------- |
| #!/bin/bash     | Bash 的 Shebang |
| $(date +%Y%m%d) | 日期格式化          |
| $((expression)) | 算术             |
| ${var:-default} | 默认值            |
| "$@"            | 所有论点           |

### 实用命令

| 命令                  | 目的          |
| ------------------- | ----------- |
| chmod +x script.sh  | 使可执行        |
| ./script.sh         | 运行脚本        |
| nohup ./script.sh & | 后台运行        |
| crontab -e          | 编辑定时任务      |
| source script.sh    | 在当前shell中运行 |

### Cron 格式

分钟(0-59) 小时(0-23) 日(1-31) 月(1-12) 星期(0-7, 0/7=周日)

## 约束与限制

- 务必先在非生产环境中测试脚本。
- 使用绝对路径以避免错误。
- 引用变量以正确处理空格
- 许多脚本需要root/sudo权限
- 用 bash -x script.sh 用于调试
