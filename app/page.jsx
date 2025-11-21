'use client';

import { useState } from 'react';
import Image from 'next/image';


export default function Page() {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(false);


    async function handleSubmit(e) {
        e.preventDefault();
        setStatus(null);
        setLoading(true);


        try {
            const res = await fetch('/api/draw', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });


            const data = await res.json();
            if (!res.ok) {
                // Obsługa błędu 400 (Walidacja e-maila / Brak danych)
                if (res.status === 400) {
                    setStatus({ type: 'error', message: data.error || 'Nieprawidłowe dane wejściowe.' });
                }
                
                // Obsługa błędu 409 (Już wylosowano)
                else if (res.status === 409 && data.already) {
                    setStatus({ type: 'already', person: data.person });
                } 
                
                // Obsługa błędu 410 (Pula pusta)
                else if (res.status === 410) {
                    setStatus({ type: 'empty' });
                } 
                
                // Ogólny błąd serwera
                else {
                    setStatus({ type: 'error', message: data.error || 'Nieznany błąd serwera' });
                }
            } else {
                setStatus({ type: 'ok', person: data.person });
            }
        } catch (err) {
            setStatus({ type: 'error', message: 'Błąd sieci. Sprawdź połączenie.' });
        } finally {
            setLoading(false);
        }
    }

    return (
        // Używamy Fragmentu, aby umieścić dekoracje na zewnątrz <main>
        <>
            {/* 🎅 Dekoracje świąteczne (pozycja fixed w CSS) */}
            <Image
                src="/santa.png"
                alt="Święty Mikołaj"
                width={500} 
                height={500} 
                className="santa-decoration"
            />
            <Image
                src="/christmas-tree.png"
                alt="Choinka świąteczna"
                width={500} 
                height={500} 
                className="tree-decoration"
            />
            
            <main style={{ fontFamily: 'system-ui, sans-serif', padding: 24 }}>
                {/* Logo firmy */}
                <Image
                    src="/logo.png"
                    alt="Logo Firmy"
                    width={150}
                    height={150}
                    className="logo"
                />
                
                <h1>Losowanie osoby</h1>

                {/* --- Formularz Losowania --- */}
                <form onSubmit={handleSubmit} style={{ marginTop: 16 }}>
                    <label style={{ display: 'block', marginBottom: 8 }}>
                        Twój e-mail:
                        <input
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required
                            placeholder="np. ja@example.com"
                            style={{ display: 'block', marginTop: 8, padding: '8px 10px', width: 320 }}
                        />
                    </label>
                    <button type="submit" disabled={loading} style={{ padding: '8px 12px' }}>
                        {loading ? 'Losuję...' : 'Losuj osobę'}
                    </button>
                </form>


                {/* --- Komunikaty Statusu --- */}
                <section style={{ marginTop: 24 }}>
                    {status?.type === 'ok' && (
                        <div>
                            <strong>✅ Wylosowałeś/aś:</strong>
                            <div>{status.person.firstName} {status.person.lastName}, email: {status.person.email}</div>
                        </div>
                    )}


                    {status?.type === 'already' && (
                        <div>
                            <strong>💡 Uwaga:</strong>
                            <div>Już losowałeś/aś. Przydzielona osoba: {status.person.firstName} {status.person.lastName}, email: {status.person.email}</div>
                        </div>
                    )}


                    {status?.type === 'empty' && (
                        <div><strong>❌ Brak dostępnych osób do wylosowania.</strong></div>
                    )}


                    {status?.type === 'error' && (
                        <div style={{ color: 'red' }}>🛑 {status.message}</div>
                    )}
                </section>
            </main>
        </>
    );
}