import fs from 'fs/promises';
import path from 'path';

// Regex do walidacji formatu e-maila: upewnia się, że jest to format 'coś@coś.coś'
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 

const DATA_DIR = path.resolve(process.cwd(), 'data');
const PEOPLE_FILE = path.join(DATA_DIR, 'people.json');
const ASSIGN_FILE = path.join(DATA_DIR, 'assignments.json');
const USED_FILE = path.join(DATA_DIR, 'usedIds.json');


async function readJson(file, fallback = null) {
    try {
        const txt = await fs.readFile(file, 'utf8');
        return JSON.parse(txt);
    } catch (e) {
        // Zwraca fallback (np. pusta tablica lub obiekt), jeśli plik nie istnieje lub jest pusty
        return fallback; 
    }
}
async function writeJson(file, obj) {
    const txt = JSON.stringify(obj, null, 2);
    await fs.writeFile(file, txt, 'utf8');
}


export async function POST(req) {
    try {
        const body = await req.json();
        const userEmail = (body.email || '').trim().toLowerCase();

        // 1. Walidacja: Sprawdzenie, czy pole jest puste
        if (!userEmail) {
            return new Response(JSON.stringify({ error: 'Brak adresu e-mail.' }), { status: 400 });
        }

        // 2. Walidacja: Sprawdzenie formatu e-maila
        if (!emailRegex.test(userEmail)) {
            return new Response(JSON.stringify({ error: 'Nieprawidłowy format adresu e-mail. Użyj formatu: nazwa@domena.pl' }), { status: 400 });
        }


        // Wczytaj dane z plików
        const people = await readJson(PEOPLE_FILE, []);
        const assignments = await readJson(ASSIGN_FILE, {});
        const usedIds = await readJson(USED_FILE, []);


        // 3. Sprawdź czy użytkownik już losował
        if (assignments[userEmail]) {
            const assignedId = assignments[userEmail];
            const assignedPerson = people.find(p => p.id === assignedId) || null;
            return new Response(JSON.stringify({
                error: 'Użytkownik już losował',
                already: true,
                person: assignedPerson
            }), { status: 409 });
        }


        // 4. Filtrowanie dostępnej puli: 
        // a) usuń już wylosowane osoby (usedIds), 
        // b) usuń samego użytkownika (p.email !== userEmail)
        const pool = people.filter(p => !usedIds.includes(p.id) && p.email.toLowerCase() !== userEmail);


        if (pool.length === 0) {
            return new Response(JSON.stringify({ error: 'Brak dostępnych osób do wylosowania' }), { status: 410 });
        }


        // 5. Losuj losowo z puli
        const idx = Math.floor(Math.random() * pool.length);
        const chosen = pool[idx];


        // 6. Zapisz przydział i użyte ID
        assignments[userEmail] = chosen.id;
        usedIds.push(chosen.id);


        // Zapis do plików (uwaga na race conditions w środowisku produkcyjnym)
        await writeJson(ASSIGN_FILE, assignments);
        await writeJson(USED_FILE, usedIds);


        return new Response(JSON.stringify({ success: true, person: chosen }), { status: 200 });
    } catch (err) {
        console.error('DRAW ERROR', err);
        return new Response(JSON.stringify({ error: 'Błąd serwera' }), { status: 500 });
    }
}