import React from 'react';
import { Bell, Check, CheckSquare, Trash2, ShieldAlert } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export const Notifications = () => {
  const notifications = useStore((state) => state.notifications);
  const updateItem = useStore((state) => state.updateItem);
  const deleteItem = useStore((state) => state.deleteItem);

  const handleMarkAllRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.read);
      for (const notif of unread) {
        await updateItem('notifications', notif.id, { ...notif, read: true });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkRead = async (notif) => {
    try {
      await updateItem('notifications', notif.id, { ...notif, read: true });
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white font-display flex items-center">
            <Bell className="w-6 h-6 mr-2.5 text-brand-500" />
            Notifications Center
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm">
            Review stock levels, invoice completions, and system event messages.
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={handleMarkAllRead} variant="secondary" size="sm" icon={Check}>
            Mark All Read
          </Button>
        </div>
      </div>

      {/* Notifications grid list */}
      <div className="space-y-3">
        {notifications.length === 0 ? (
          <Card variant="glass" className="py-12 text-center text-slate-400">
            No system notifications logged.
          </Card>
        ) : (
          notifications.map((notif) => (
            <Card
              key={notif.id}
              variant="glass"
              className={`p-4 transition-all duration-200 border-l-4
                ${notif.read ? 'opacity-65 border-l-slate-300 dark:border-l-slate-800' : 'border-l-brand-500'}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start space-x-3.5 min-w-0">
                  <div className={`p-2 rounded-lg mt-0.5
                    ${notif.type === 'Low Stock' ? 'bg-amber-500/10 text-amber-500' : 'bg-brand-500/10 text-brand-500'}`}
                  >
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                        {notif.type}
                      </span>
                      <span className="text-[9px] text-slate-450">
                        {new Date(notif.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-1 leading-relaxed">
                      {notif.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {!notif.read && (
                    <button
                      onClick={() => handleMarkRead(notif)}
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded transition-colors"
                      title="Mark as Read"
                    >
                      <CheckSquare className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => deleteItem('notifications', notif.id)}
                    className="p-1 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded transition-colors"
                    title="Delete Notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
