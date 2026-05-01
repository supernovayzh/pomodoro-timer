import React, { useState, useEffect, useRef } from 'react';
import './App.css';

interface TimerState {
  minutes: number;
  seconds: number;
  isRunning: boolean;
  isWorkTime: boolean;
  workMinutes: number;
  breakMinutes: number;
  completedPomodoros: number;
  soundEnabled: boolean;
}

const PomodoroTimer: React.FC = () => {
  const [timer, setTimer] = useState<TimerState>({
    minutes: 25,
    seconds: 0,
    isRunning: false,
    isWorkTime: true,
    workMinutes: 25,
    breakMinutes: 5,
    completedPomodoros: 0,
    soundEnabled: true
  });

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Request notification permission on component mount
  useEffect(() => {
    const requestNotificationPermission = async () => {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
      }
    };

    requestNotificationPermission();
  }, []);

  useEffect(() => {
    if (timer.isRunning) {
      intervalRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev.seconds === 0) {
            if (prev.minutes === 0) {
              // Timer finished
              handleTimerComplete();
              return {
                ...prev,
                minutes: prev.isWorkTime ? prev.breakMinutes : prev.workMinutes,
                seconds: 0,
                isWorkTime: !prev.isWorkTime
              };
            }
            return {
              ...prev,
              minutes: prev.minutes - 1,
              seconds: 59
            };
          }
          return {
            ...prev,
            seconds: prev.seconds - 1
          };
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timer.isRunning, timer.isWorkTime, timer.workMinutes, timer.breakMinutes]);

  const showNotification = () => {
    if ('Notification' in window && notificationPermission === 'granted') {
      new Notification('番茄钟', {
        body: '时间到了，该休息了！',
        icon: '/favicon.ico',
        badge: '/favicon.ico'
      });
    }
  };

  const playAlertSound = () => {
    if (!timer.soundEnabled) return;

    try {
      const audio = new Audio('/timer-alert.mp3');
      audio.volume = 0.5; // 设置音量为50%
      audio.play().catch(error => {
        console.log('Failed to play alert sound:', error);
      });
    } catch (error) {
      console.log('Error creating audio element:', error);
    }
  };

  const handleTimerComplete = () => {
    setTimer(prev => ({
      ...prev,
      completedPomodoros: prev.completedPomodoros + 1
    }));

    // Show notification
    showNotification();

    // Play alert sound
    playAlertSound();
  };

  const startTimer = () => {
    setTimer(prev => ({ ...prev, isRunning: true }));
  };

  const pauseTimer = () => {
    setTimer(prev => ({ ...prev, isRunning: false }));
  };

  const resetTimer = () => {
    setTimer(prev => ({
      ...prev,
      minutes: prev.isWorkTime ? prev.workMinutes : prev.breakMinutes,
      seconds: 0,
      isRunning: false
    }));
  };

  const toggleSound = () => {
    setTimer(prev => ({
      ...prev,
      soundEnabled: !prev.soundEnabled
    }));
  };

  const formatTime = (minutes: number, seconds: number) => {
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleWorkMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 25;
    setTimer(prev => ({ ...prev, workMinutes: value, minutes: prev.isWorkTime ? value : prev.minutes }));
  };

  const handleBreakMinutesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 5;
    setTimer(prev => ({ ...prev, breakMinutes: value, minutes: !prev.isWorkTime ? value : prev.minutes }));
  };

  return (
    <div className="pomodoro-container">
      <div className="max-w-2xl w-full mx-auto">
        {/* Header with modern design */}
        <div className="pomodoro-header">
          <div className="pomodoro-tomato-icon">
            <span className="text-3xl">🍅</span>
          </div>
          <h1 className="pomodoro-title text-5xl font-bold text-gray-800 mb-2">
            番茄钟计时器
          </h1>
          <p className="pomodoro-subtitle text-gray-600 text-lg">
            专注工作，高效休息
          </p>
        </div>

        {/* Main timer display with modern design */}
        <div className="pomodoro-timer-card">
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="pomodoro-timer-display">
                <div className="text-center">
                  <div className="pomodoro-timer-text">
                    {formatTime(timer.minutes, timer.seconds)}
                  </div>
                  <div className="pomodoro-timer-label">
                    {timer.isWorkTime ? '工作时间' : '休息时间'}
                  </div>
                </div>
              </div>
              {/* Decorative ring */}
              <div className="decorative-ring"></div>
            </div>
          </div>

          {/* Control buttons with modern design */}
          <div className="flex justify-center gap-4 mb-6">
            {!timer.isRunning ? (
              <button
                onClick={startTimer}
                className="pomodoro-control-button button-green"
              >
                开始
              </button>
            ) : (
              <button
                onClick={pauseTimer}
                className="pomodoro-control-button button-yellow"
              >
                暂停
              </button>
            )}
            <button
              onClick={resetTimer}
              className="pomodoro-control-button button-red"
            >
              重置
            </button>
            <button
              onClick={toggleSound}
              className={`pomodoro-control-button ${timer.soundEnabled ? 'button-yellow' : 'button-gray'}`}
            >
              {timer.soundEnabled ? ' 🔊' : ' 🔇'}
            </button>
          </div>

          {/* Settings with modern design */}
          <div className="pomodoro-settings">
            <h3 className="pomodoro-settings-title">
              时间设置
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2 modern-subtitle">
                  工作时间 (分钟)
                </label>
                <input
                  type="number"
                  value={timer.workMinutes}
                  onChange={handleWorkMinutesChange}
                  className="pomodoro-input"
                  min="1"
                  max="60"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2 modern-subtitle">
                  休息时间 (分钟)
                </label>
                <input
                  type="number"
                  value={timer.breakMinutes}
                  onChange={handleBreakMinutesChange}
                  className="pomodoro-input"
                  min="1"
                  max="30"
                />
              </div>
            </div>
          </div>

          {/* Progress with modern design */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600 modern-subtitle">
                已完成番茄钟
              </span>
              <span className="text-sm font-bold text-gray-800 modern-subtitle">
                {timer.completedPomodoros}
              </span>
            </div>
            <div className="pomodoro-progress-bar">
              <div
                className="pomodoro-progress-fill"
                style={{ width: `${Math.min(timer.completedPomodoros * 10, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Statistics with modern design */}
        <div className="pomodoro-stats-card">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="pomodoro-stat-value text-indigo-600">
                {timer.completedPomodoros}
              </div>
              <div className="pomodoro-stat-label">
                完成次数
              </div>
            </div>
            <div>
              <div className="pomodoro-stat-value text-green-600">
                {timer.completedPomodoros * timer.workMinutes}
              </div>
              <div className="pomodoro-stat-label">
                专注分钟
              </div>
            </div>
            <div>
              <div className="pomodoro-stat-value text-blue-600">
                {timer.completedPomodoros * timer.breakMinutes}
              </div>
              <div className="pomodoro-stat-label">
                休息分钟
              </div>
            </div>
          </div>
        </div>

        {/* Notification and sound status */}
        <div className="bg-white rounded-lg shadow-md p-4 mt-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm text-gray-600">通知状态：</span>
              {notificationPermission === 'granted' && (
                <>
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="text-sm text-green-600 font-medium">已开启</span>
                </>
              )}
              {notificationPermission === 'denied' && (
                <>
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  <span className="text-sm text-red-600 font-medium">已拒绝</span>
                  <button
                    onClick={() => window.location.reload()}
                    className="text-xs text-blue-600 hover:underline ml-2"
                  >
                    重新申请
                  </button>
                </>
              )}
              {notificationPermission === 'default' && (
                <>
                  <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                  <span className="text-sm text-yellow-600">等待中...</span>
                </>
              )}
            </div>
            <div className="flex items-center justify-center gap-2">
              <span className="text-sm text-gray-600">提示音：</span>
              {timer.soundEnabled ? (
                <>
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <span className="text-sm text-green-600 font-medium">已开启</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                  <span className="text-sm text-gray-600 font-medium">已关闭</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PomodoroTimer;
