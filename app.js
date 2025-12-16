import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// --- TUS CREDENCIALES DE SUPABASE ---
const SUPABASE_URL = 'TU_URL_AQUI'; // <--- Poner URL de Project Settings
const SUPABASE_KEY = 'TU_API_KEY_AQUI'; // <--- Poner API Key (anon public)
const whatsappNumber = "56912345678"; // Tu número

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const formatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0
});

export async function cargarCatalogo() {
    const contenedor = document.getElementById('product-grid');
    if (!contenedor) return;

    const { data: productos, error } = await supabase
        .from('recetas')
        .select('*')
        .order('nombre');

    if (error) {
        console.error('Error:', error);
        contenedor.innerHTML = '<p class="text-center text-red-500 col-span-full">Error conectando con la base de datos. Verifica las credenciales en app.js</p>';
        return;
    }

    if (productos.length === 0) {
        contenedor.innerHTML = '<p class="text-center text-gray-500 col-span-full">No hay productos en el catálogo aún.</p>';
        return;
    }

    contenedor.innerHTML = '';

    // Generar tarjeta con diseño STITCH
    productos.forEach(prod => {
        const img = prod.imagen_url || 'https://images.unsplash.com/photo-1563729768-397d69780073?q=80&w=800';
        const precio = formatter.format(prod.precio_venta || 0);
        const categoria = prod.categoria || 'General';

        // Este HTML es idéntico al diseño bonito que mandaste
        const cardHTML = `
            <div class="group bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm hover:shadow-xl border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300 flex flex-col product-card" data-category="${categoria}">
                <div class="relative h-64 overflow-hidden">
                    <img alt="${prod.nombre}" class="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500" src="${img}"/>
                    <div class="absolute top-3 right-3 bg-white dark:bg-gray-900 px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wide text-gray-800 dark:text-gray-200 shadow-sm">
                        ${categoria}
                    </div>
                </div>
                <div class="p-5 flex flex-col flex-grow">
                    <h3 class="font-heading text-xl font-bold text-gray-900 dark:text-white mb-2">${prod.nombre}</h3>
                    <p class="text-gray-500 dark:text-gray-400 text-sm mb-4 line-clamp-2">Producto artesanal de calidad premium.</p>
                    <div class="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700 flex flex-col gap-3">
                        <div class="flex justify-between items-baseline">
                            <span class="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">Precio</span>
                            <span class="text-lg font-bold text-primary">${precio}</span>
                        </div>
                        <a href="https://wa.me/${whatsappNumber}?text=Hola, quiero pedir: ${encodeURIComponent(prod.nombre)}" target="_blank" class="w-full py-2.5 px-4 bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-lg font-medium transition-colors duration-200 flex justify-center items-center gap-2">
                            <span>Pedir</span>
                            <span class="material-icons-outlined text-sm">whatsapp</span>
                        </a>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += cardHTML;
    });
}

// Lógica de Filtros
function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Reset estilos
            buttons.forEach(b => {
                b.classList.remove('bg-primary', 'text-white');
                b.classList.add('bg-surface-light', 'text-gray-700', 'border');
            });
            // Estilo activo
            e.target.classList.remove('bg-surface-light', 'text-gray-700', 'border');
            e.target.classList.add('bg-primary', 'text-white');

            const filter = e.target.dataset.filter;
            const cards = document.querySelectorAll('.product-card');
            
            cards.forEach(card => {
                if (filter === 'Todos' || card.dataset.category === filter) {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    cargarCatalogo();
    setupFilters();
});