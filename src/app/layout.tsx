// /src/app/layout.js
import '../globals.css';
import { useEffect } from 'react';
import { requestFirebaseNotificationPermission, onMessageListener } from '../../firebase';

export default function RootLayout({ children }) {

  useEffect(() => {
    requestFirebaseNotificationPermission();

    onMessageListener()
      .then(payload => {
        console.log('Foreground message: ', payload);
        alert(payload.notification?.title + "\n" + payload.notification?.body);
      })
      .catch(err => console.log('onMessage error: ', err));
  }, []);

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}