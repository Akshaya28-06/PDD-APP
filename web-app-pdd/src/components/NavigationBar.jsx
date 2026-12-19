import React from 'react';
import { Home, Clock, Activity, MessageSquare, User } from 'lucide-react';

export function NavigationBar({ activeTab, onTabChange }) {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'history', label: 'History', icon: Clock },
    { id: 'clinical-ai', label: 'Clinical AI', icon: Activity, isCenter: true },
    { id: 'assistant', label: 'Assistant', icon: MessageSquare },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <div className="bottom-dock-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            className={`nav-tab-btn ${isActive ? 'active' : ''} ${item.isCenter ? 'clinical-ai-center' : ''}`}
            onClick={() => onTabChange(item.id)}
            aria-label={item.label}
          >
            <Icon
              size={isActive ? 22 : 20}
              strokeWidth={isActive ? 2.5 : 2}
              color={isActive ? '#2563eb' : '#64748b'}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
