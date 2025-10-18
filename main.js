// 全局变量 - 存储所有烘箱计时器
const ovenTimers = {};
const alarmSound = document.getElementById('alarm-sound');

// 初始化应用
function initApp() {
    // 注册所有烘箱项目的事件监听
    document.querySelectorAll('.oven-item').forEach(oven => {
        const ovenId = oven.dataset.id;
        const startBtn = oven.querySelector('.start-btn');
        const stopBtn = oven.querySelector('.stop-btn');
        const resetBtn = oven.querySelector('.reset-btn');
        
        // 开始按钮点击事件
        startBtn.addEventListener('click', () => {
            startTimer(ovenId);
        });
        
        // 停止按钮点击事件
        stopBtn.addEventListener('click', () => {
            stopTimer(ovenId);
        });
        
        // 重置按钮点击事件
        resetBtn.addEventListener('click', () => {
            resetTimer(ovenId);
        });
    });
    
    // 尝试从本地存储恢复计时器状态
    loadFromLocalStorage();
    
    // 监听页面关闭事件，保存计时器状态
    window.addEventListener('beforeunload', saveToLocalStorage);
}

// 开始计时器
function startTimer(ovenId) {
    const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
    const hoursInput = oven.querySelector('.hours-input');
    const minutesInput = oven.querySelector('.minutes-input');
    const secondsInput = oven.querySelector('.seconds-input');
    
    // 获取用户输入的时间
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;
    
    // 验证输入是否有效
    if (hours === 0 && minutes === 0 && seconds === 0) {
        alert('请设置有效的倒计时时间');
        return;
    }
    
    // 计算总秒数
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;
    
    // 停止可能正在运行的计时器
    if (ovenTimers[ovenId]) {
        clearInterval(ovenTimers[ovenId].interval);
    }
    
    // 创建新的计时器对象
    ovenTimers[ovenId] = {
        totalSeconds: totalSeconds,
        remainingSeconds: totalSeconds,
        interval: null
    };
    
    // 更新UI状态
    updateTimerUI(ovenId);
    
    // 禁用输入和开始按钮，启用停止和重置按钮
    hoursInput.disabled = true;
    minutesInput.disabled = true;
    secondsInput.disabled = true;
    oven.querySelector('.start-btn').disabled = true;
    oven.querySelector('.stop-btn').disabled = false;
    oven.querySelector('.reset-btn').disabled = false;
    
    // 启动计时器
    ovenTimers[ovenId].interval = setInterval(() => {
        ovenTimers[ovenId].remainingSeconds--;
        
        // 更新UI
        updateTimerUI(ovenId);
        
        // 检查是否倒计时结束
        if (ovenTimers[ovenId].remainingSeconds <= 0) {
            completeTimer(ovenId);
        }
    }, 1000);
}

// 停止计时器
function stopTimer(ovenId) {
    if (ovenTimers[ovenId] && ovenTimers[ovenId].interval) {
        clearInterval(ovenTimers[ovenId].interval);
        ovenTimers[ovenId].interval = null;
        
        const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
        oven.querySelector('.stop-btn').disabled = true;
        oven.querySelector('.start-btn').disabled = false;
    }
}

// 重置计时器
function resetTimer(ovenId) {
    stopTimer(ovenId);
    
    const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
    const hoursInput = oven.querySelector('.hours-input');
    const minutesInput = oven.querySelector('.minutes-input');
    const secondsInput = oven.querySelector('.seconds-input');
    
    // 清空输入
    hoursInput.value = '';
    minutesInput.value = '';
    secondsInput.value = '';
    
    // 启用输入，禁用按钮
    hoursInput.disabled = false;
    minutesInput.disabled = false;
    secondsInput.disabled = false;
    oven.querySelector('.start-btn').disabled = false;
    oven.querySelector('.stop-btn').disabled = true;
    oven.querySelector('.reset-btn').disabled = true;
    
    // 更新UI
    oven.querySelector('.timer-display').textContent = '--:--:--';
    oven.querySelector('.status-text').textContent = '未启动';
    oven.querySelector('.status-text').className = 'status-text inactive-status';
    oven.querySelector('.status-indicator').className = 'status-indicator inactive';
    
    // 从全局变量中移除计时器
    delete ovenTimers[ovenId];
}

// 完成计时器（倒计时结束）
function completeTimer(ovenId) {
    stopTimer(ovenId);
    
    const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
    
    // 更新状态为完成
    oven.querySelector('.status-text').textContent = '烘烤结束';
    oven.querySelector('.status-text').className = 'status-text completed-status';
    oven.querySelector('.status-indicator').className = 'status-indicator completed';
    
    // 播放提示音
    playAlarmSound();
    
    // 添加视觉提醒
    oven.classList.add('sound-alert');
    setTimeout(() => {
        oven.classList.remove('sound-alert');
    }, 3000);
}

// 更新计时器UI显示
function updateTimerUI(ovenId) {
    const timer = ovenTimers[ovenId];
    if (!timer) return;
    
    const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
    const timerDisplay = oven.querySelector('.timer-display');
    const statusText = oven.querySelector('.status-text');
    const statusIndicator = oven.querySelector('.status-indicator');
    
    // 计算时、分、秒
    const hours = Math.floor(timer.remainingSeconds / 3600);
    const minutes = Math.floor((timer.remainingSeconds % 3600) / 60);
    const seconds = timer.remainingSeconds % 60;
    
    // 格式化时间显示
    const formattedTime = `${padZero(hours)}:${padZero(minutes)}:${padZero(seconds)}`;
    timerDisplay.textContent = formattedTime;
    
    // 更新状态
    if (timer.interval) {
        statusText.textContent = '正在运行';
        statusText.className = 'status-text running-status';
        statusIndicator.className = 'status-indicator running';
    }
}

// 数字补零
function padZero(num) {
    return num.toString().padStart(2, '0');
}

// 播放警报声音
function playAlarmSound() {
    try {
        alarmSound.currentTime = 0;
        alarmSound.play().catch(error => {
            console.log('无法播放声音:', error);
        });
    } catch (e) {
        console.error('播放声音失败:', e);
    }
}

// 保存计时器状态到本地存储
function saveToLocalStorage() {
    const timersToSave = {};
    
    // 保存所有计时器状态，但不保存interval对象
    Object.keys(ovenTimers).forEach(ovenId => {
        timersToSave[ovenId] = {
            totalSeconds: ovenTimers[ovenId].totalSeconds,
            remainingSeconds: ovenTimers[ovenId].remainingSeconds,
            isRunning: ovenTimers[ovenId].interval !== null
        };
    });
    
    localStorage.setItem('ovenTimers', JSON.stringify(timersToSave));
}

// 从本地存储加载计时器状态
function loadFromLocalStorage() {
    try {
        const savedTimers = JSON.parse(localStorage.getItem('ovenTimers') || '{}');
        
        Object.keys(savedTimers).forEach(ovenId => {
            const savedTimer = savedTimers[ovenId];
            const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
            
            if (oven) {
                // 设置输入值
                const hoursInput = oven.querySelector('.hours-input');
                const minutesInput = oven.querySelector('.minutes-input');
                const secondsInput = oven.querySelector('.seconds-input');
                
                const hours = Math.floor(savedTimer.totalSeconds / 3600);
                const minutes = Math.floor((savedTimer.totalSeconds % 3600) / 60);
                const seconds = savedTimer.totalSeconds % 60;
                
                hoursInput.value = hours > 0 ? hours : '';
                minutesInput.value = minutes > 0 ? minutes : '';
                secondsInput.value = seconds > 0 ? seconds : '';
                
                // 恢复计时器
                ovenTimers[ovenId] = {
                    totalSeconds: savedTimer.totalSeconds,
                    remainingSeconds: savedTimer.remainingSeconds,
                    interval: null
                };
                
                if (savedTimer.remainingSeconds <= 0) {
                    // 已完成的计时器
                    completeTimer(ovenId);
                } else if (savedTimer.isRunning) {
                    // 正在运行的计时器，重新启动
                    startTimer(ovenId);
                } else {
                    // 暂停的计时器
                    updateTimerUI(ovenId);
                    
                    // 更新UI状态
                    hoursInput.disabled = true;
                    minutesInput.disabled = true;
                    secondsInput.disabled = true;
                    oven.querySelector('.start-btn').disabled = false;
                    oven.querySelector('.stop-btn').disabled = true;
                    oven.querySelector('.reset-btn').disabled = false;
                }
            }
        });
    } catch (e) {
        console.error('加载本地存储失败:', e);
    }
}

// 添加键盘事件处理
function addKeyboardSupport() {
    document.addEventListener('keydown', (e) => {
        // 按下空格暂停/继续所有计时器
        if (e.code === 'Space') {
            e.preventDefault();
            toggleAllTimers();
        }
        
        // 按下Escape重置所有计时器
        if (e.code === 'Escape' && e.shiftKey) {
            e.preventDefault();
            if (confirm('确定要重置所有计时器吗？')) {
                resetAllTimers();
            }
        }
    });
}

// 切换所有计时器的状态
function toggleAllTimers() {
    let hasRunning = false;
    
    // 检查是否有运行中的计时器
    Object.keys(ovenTimers).forEach(ovenId => {
        if (ovenTimers[ovenId].interval) {
            hasRunning = true;
        }
    });
    
    // 如果有运行中的，全部停止；否则全部启动（如果有设置时间）
    Object.keys(ovenTimers).forEach(ovenId => {
        if (hasRunning) {
            if (ovenTimers[ovenId].interval) {
                stopTimer(ovenId);
            }
        } else {
            const oven = document.querySelector(`.oven-item[data-id="${ovenId}"]`);
            if (oven && !ovenTimers[ovenId].interval && ovenTimers[ovenId].remainingSeconds > 0) {
                // 重新开始暂停的计时器
                ovenTimers[ovenId].interval = setInterval(() => {
                    ovenTimers[ovenId].remainingSeconds--;
                    updateTimerUI(ovenId);
                    
                    if (ovenTimers[ovenId].remainingSeconds <= 0) {
                        completeTimer(ovenId);
                    }
                }, 1000);
                
                oven.querySelector('.stop-btn').disabled = false;
                oven.querySelector('.start-btn').disabled = true;
                updateTimerUI(ovenId);
            }
        }
    });
}

// 重置所有计时器
function resetAllTimers() {
    Object.keys(ovenTimers).forEach(ovenId => {
        resetTimer(ovenId);
    });
    localStorage.removeItem('ovenTimers');
}

// 添加响应式优化
function addResponsiveOptimizations() {
    // 监听窗口大小变化，调整UI布局
    window.addEventListener('resize', () => {
        const isMobile = window.innerWidth < 768;
        
        document.querySelectorAll('.oven-item').forEach(oven => {
            const timerControls = oven.querySelector('.timer-controls');
            
            if (isMobile) {
                timerControls.classList.add('mobile-layout');
            } else {
                timerControls.classList.remove('mobile-layout');
            }
        });
    });
    
    // 初始化时检查一次
    window.dispatchEvent(new Event('resize'));
}

// 文档加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => {
    initApp();
    addKeyboardSupport();
    addResponsiveOptimizations();
});