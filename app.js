document.addEventListener('DOMContentLoaded', () => {
    // Elementos del DOM
    const btnAdd = document.getElementById('btn-add');
    const btnPrint = document.getElementById('btn-print');
    const tableBody = document.querySelector('#products-table tbody');
    const invoiceNum = document.getElementById('invoice-num');
    const invoiceDate = document.getElementById('invoice-date');

    // Configuración inicial: Número de factura y fecha de hoy
    if (invoiceNum) invoiceNum.textContent = 'FAC-' + Math.floor(Math.random() * 90000 + 10000);
    if (invoiceDate) invoiceDate.value = new Date().toISOString().split('T')[0];

    // Agregar filas dinámicamente
    function agregarFila() {
        if (!tableBody) return;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="input-table" placeholder="Descripción"></td>
            <td class="text-center"><input type="number" class="input-table qty" value="1" min="1"></td>
            <td class="text-right"><input type="number" class="input-table price" value="0" min="0" step="0.01"></td>
            <td class="text-right subtotal-cell">0.00</td>
            <td class="no-print text-center">
                <button type="button" class="btn btn-danger btn-sm" title="Eliminar">✕</button>
            </td>
        `;

        tableBody.appendChild(row);

        // Escuchar eventos input en los campos de la fila recién creada
        row.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', () => {
                validarNoNegativos(input);
                // Multiplicar cantidad × precio para el subtotal por fila
                const qty = parseFloat(row.querySelector('.qty').value) || 0;
                const price = parseFloat(row.querySelector('.price').value) || 0;
                const subtotal = qty * price;
                
                row.querySelector('.subtotal-cell').textContent = subtotal.toFixed(2);
                calcularTotales();
            });
        });

        // Eliminar producto y recalcular
        row.querySelector('.btn-danger').addEventListener('click', () => {
            row.remove();
            calcularTotales();
        });
    }

    // Evitar valores negativos
    function validarNoNegativos(input) {
        if (input.type === 'number' && input.value < 0) {
            input.value = 0;
        }
    }

    // Calcular totales: Subtotal general, IVA (10%) y Total final
    function calcularTotales() {
        let subtotalGeneral = 0;

        // Uso obligatorio de querySelectorAll y forEach para sumar todos los subtotales
        document.querySelectorAll('.subtotal-cell').forEach(cell => {
            subtotalGeneral += parseFloat(cell.textContent) || 0;
        });

        const iva = subtotalGeneral * 0.10; // IVA (10%)
        const totalFinal = subtotalGeneral + iva;

        // Actualizar UI
        const actualizarUI = (id, valor) => {
            const el = document.getElementById(id);
            if (el) el.textContent = valor.toFixed(2);
        };

        actualizarUI('subtotal-gral', subtotalGeneral);
        actualizarUI('iva-10', iva);
        actualizarUI('total-final', totalFinal);
    }

    // Lógica de impresión
    function imprimirFactura() {
        const nombreCliente = document.getElementById('client-name').value.trim();
        
        if (!nombreCliente) {
            alert("El nombre del cliente es obligatorio.");
            return;
        }

        if (document.querySelectorAll('#products-table tbody tr').length === 0) {
            alert("Debe agregar al menos un producto.");
            return;
        }

        window.print();
    }

    // Listeners
    if (btnAdd) btnAdd.addEventListener('click', agregarFila);
    if (btnPrint) btnPrint.addEventListener('click', imprimirFactura);

    // Cargar fila inicial
    agregarFila();
});
