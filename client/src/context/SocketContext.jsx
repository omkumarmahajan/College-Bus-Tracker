import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [liveBusUpdates, setLiveBusUpdates] = useState({});
  const [liveNotifications, setLiveNotifications] = useState([]);
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    const isDeployed = typeof window !== 'undefined' && 
      window.location.hostname !== 'localhost' && 
      window.location.hostname !== '127.0.0.1';

    const socketUrl = import.meta.env.VITE_SOCKET_URL || (isDeployed ? null : 'http://localhost:5000');

    if (!socketUrl) {
      console.log('⚡ Running in cloud REST mode. (To enable live WebSockets in production, set VITE_SOCKET_URL)');
      return;
    }

    const socketInstance = io(socketUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    socketInstance.on('connect', () => {
      console.log('⚡ Connected to College Bus Tracker WebSocket:', socketInstance.id);
      setIsConnected(true);
    });

    socketInstance.on('disconnect', () => {
      console.log('⚡ Disconnected from WebSocket');
      setIsConnected(false);
    });

    // Real-time bus update
    socketInstance.on('bus_updated', (busData) => {
      if (busData && busData._id) {
        setLiveBusUpdates(prev => ({
          ...prev,
          [busData._id]: busData
        }));
      }
    });

    // Stop reached notification
    socketInstance.on('stop_reached', (data) => {
      const notice = {
        id: `stop-${Date.now()}`,
        type: 'info',
        title: `🚏 ${data.bus?.busNumber || 'Bus'} reached ${data.reachedStopName}`,
        message: `Next stop: ${data.nextStopName} (ETA ~${data.bus?.estimatedArrivalMinutes || 8} min)`,
        timestamp: new Date().toLocaleTimeString()
      };
      setLiveNotifications(prev => [notice, ...prev.slice(0, 19)]);
      setActiveAlert(notice);
      setTimeout(() => setActiveAlert(null), 4000);
    });

    // Bus delayed notification
    socketInstance.on('bus_delayed', (data) => {
      const notice = {
        id: `delay-${Date.now()}`,
        type: 'warning',
        title: `⚠️ ${data.bus?.busNumber || 'Bus'} Delayed by ${data.delayMinutes} mins`,
        message: `Reason: ${data.delayReason || 'Traffic delay'}. Next stop ETA updated.`,
        timestamp: new Date().toLocaleTimeString()
      };
      setLiveNotifications(prev => [notice, ...prev.slice(0, 19)]);
      setActiveAlert(notice);
      setTimeout(() => setActiveAlert(null), 4000);
    });

    // Trip started notification
    socketInstance.on('trip_started', (busData) => {
      const notice = {
        id: `trip-start-${Date.now()}`,
        type: 'success',
        title: `🟢 ${busData.busNumber} Trip Started`,
        message: `Departed ${busData.currentStopName}. Heading towards ${busData.nextStopName}.`,
        timestamp: new Date().toLocaleTimeString()
      };
      setLiveNotifications(prev => [notice, ...prev.slice(0, 19)]);
      setActiveAlert(notice);
      setTimeout(() => setActiveAlert(null), 4000);
    });

    // Trip ended notification
    socketInstance.on('trip_ended', (busData) => {
      const notice = {
        id: `trip-end-${Date.now()}`,
        type: 'info',
        title: `🏁 ${busData.busNumber} Trip Completed`,
        message: `Reached final destination ${busData.currentStopName}. All passengers arrived safely.`,
        timestamp: new Date().toLocaleTimeString()
      };
      setLiveNotifications(prev => [notice, ...prev.slice(0, 19)]);
      setActiveAlert(notice);
      setTimeout(() => setActiveAlert(null), 4000);
    });

    // New announcement notification
    socketInstance.on('new_announcement', (announcement) => {
      const notice = {
        id: `anc-${Date.now()}`,
        type: announcement.priority === 'urgent' ? 'urgent' : 'announcement',
        title: `📢 ${announcement.title}`,
        message: announcement.message,
        timestamp: new Date().toLocaleTimeString()
      };
      setLiveNotifications(prev => [notice, ...prev.slice(0, 19)]);
      setActiveAlert(notice);
      setTimeout(() => setActiveAlert(null), 9000);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const joinBusRoom = useCallback((busId) => {
    if (socket && busId) {
      socket.emit('join_bus_room', busId);
    }
  }, [socket]);

  const leaveBusRoom = useCallback((busId) => {
    if (socket && busId) {
      socket.emit('leave_bus_room', busId);
    }
  }, [socket]);

  const clearAlert = () => setActiveAlert(null);

  const value = {
    socket,
    isConnected,
    liveBusUpdates,
    liveNotifications,
    activeAlert,
    clearAlert,
    joinBusRoom,
    leaveBusRoom
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
