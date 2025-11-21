import './globals.css';

export const metadata = {
  title: 'Losowanie prezentów świątecznych!',
  description: 'Szybkie i anonimowe narzędzie do losowania Tajnego Mikołaja (Secret Santa).',
}



export default function RootLayout({ children }) {
 return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}