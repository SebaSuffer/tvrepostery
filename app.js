import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm'

// --- ⚠️ TUS CREDENCIALES AQUI ---
const SUPABASE_URL = 'TU_URL_DE_SUPABASE'; // Pégalos aquí
const SUPABASE_KEY = 'TU_KEY_DE_SUPABASE'; // Pégalos aquí
const whatsappNumber = "56912345678"; // Tu número real

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Formateador de dinero Chileno
const formatter = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0
});

export async function cargarCatalogo() {
    const contenedor = document.getElementById('product-grid');
    if (!contenedor) return;

    // 1. Obtener productos de BD
    const { data: productos, error } = await supabase
        .from('recetas')
        .select('*')
        .order('nombre');

    if (error) {
        console.error('Error:', error);
        contenedor.innerHTML = '<p class="text-center col-span-full text-red-500">Hubo un problema cargando el menú.</p>';
        return;
    }

    // 2. Limpiar
    contenedor.innerHTML = '';

    // 3. Generar Tarjetas con Diseño Premium
    productos.forEach(prod => {
        // Imagen por defecto si no tiene
        const img = prod.imagen_url || 'https://images.unsplash.com/photo-1563729768-397d69780073?q=80&w=800';
        const precio = formatter.format(prod.precio_venta || 0);
        const cat = prod.categoria || 'General';

        // HTML DE LA TARJETA (DISEÑO SCREEN1.PNG)
        const cardHTML = `
            <div class="group bg-white rounded-2xl shadow-sm hover:shadow-xl border border-gray-100 overflow-hidden transition-all duration-300 flex flex-col product-card" data-category="${cat}">
                
                <div class="relative h-64 overflow-hidden bg-gray-100">
                    <img alt="${prod.nombre}" class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700" src="${img}"/>
                    <div class="absolute top-3 right-3 bg-white/90 backdrop-blur px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider text-gray-800 shadow-sm">
                        ${cat}
                    </div>
                </div>

                <div class="p-6 flex flex-col flex-grow">
                    <h3 class="font-sans text-xl font-bold text-gray-900 mb-2 leading-tight">${prod.nombre}</h3>
                    <p class="text-gray-500 text-sm mb-6 line-clamp-2 leading-relaxed">
                        Exquisita preparación artesanal con los mejores ingredientes seleccionados.
                    </p>
                    
                    <div class="mt-auto pt-4 border-t border-gray-50 flex flex-col gap-4">
                        <div class="flex justify-between items-baseline">
                            <span class="text-xs text-gray-400 font-bold uppercase tracking-wide">Precio Desde</span>
                            <span class="text-xl font-extrabold text-primary">${precio}</span>
                        </div>
                        
                        <a href="https://wa.me/${whatsappNumber}?text=Hola! Quiero cotizar: ${encodeURIComponent(prod.nombre)}" 
                           target="_blank"
                           class="w-full py-3 px-4 bg-white border-2 border-primary text-primary hover:bg-primary hover:text-white rounded-xl font-bold text-sm transition-all duration-300 flex justify-center items-center gap-2 group-hover:shadow-lg group-hover:shadow-primary/20">
                            <span>Ver opciones</span>
                            <i class="fas fa-arrow-right text-xs"></i>
                        </a>
                    </div>
                </div>
            </div>
        `;
        contenedor.innerHTML += cardHTML;
    });
}

// Filtros
function setupFilters() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Estilos
            buttons.forEach(b => {
                b.classList.remove('bg-primary', 'text-white', 'shadow-md');
                b.classList.add('bg-white', 'text-gray-600', 'border');
            });
            e.target.classList.remove('bg-white', 'text-gray-600', 'border');
            e.target.classList.add('bg-primary', 'text-white', 'shadow-md');

            // Lógica
            const filter = e.target.dataset.filter;
            const cards = document.querySelectorAll('.product-card');
            
            cards.forEach(card => {
                if (filter === 'Todos' || card.dataset.category === filter) {
                    card.classList.remove('hidden');
                    card.classList.add('flex');
                } else {
                    card.classList.add('hidden');
                    card.classList.remove('flex');
                }
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    cargarCatalogo();
    setupFilters();
});