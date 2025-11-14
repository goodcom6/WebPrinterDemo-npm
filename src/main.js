import './style.css';
import { GcPrinter } from 'goodcom-web-printer';

document.querySelector('#app').innerHTML = `
<div class="max-w-3xl mx-auto p-6">
    <h1 class="text-3xl font-bold text-gray-800 mb-4">Goodcom Printer SDK</h1>
    
    <!-- Status Display -->
    <div id="status" class="mb-4 p-3 rounded-md bg-gray-100 text-gray-700 font-mono text-sm break-words">&nbsp;</div>

    <!-- Feature Testing Area -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">

        <!-- HTML Printing -->
        <div class="space-y-3">
            <h2 class="text-xl font-semibold mb-2">1. Print HTML</h2>
            <textarea id="html-content" rows="4" class="w-full p-2 border rounded-md font-mono text-sm">
                &lt;h1&gt;HTML Test&lt;/h1&gt;
                &lt;p&gt;This is a &lt;b&gt;bold&lt;/b&gt; test.&lt;/p&gt;
                &lt;hr&gt;
            </textarea>
            <button id="btn-html" class="w-full bg-blue-500 text-white py-2 px-4 rounded-md font-semibold hover:bg-blue-600">
                Print HTML
            </button>
        </div>

        <!-- PDF Printing -->
        <div class="space-y-3">
            <h2 class="text-xl font-semibold mb-2">2. Print PDF</h2>
            <input type="file" id="pdf-file" accept=".pdf" class="w-full text-sm">
            <button id="btn-pdf" class="w-full bg-blue-500 text-white py-2 px-4 rounded-md font-semibold hover:bg-blue-600">
                Print PDF File
            </button>
        </div>

        <!-- Base64 Image Printing -->
        <div class="space-y-3">
            <h2 class="text-xl font-semibold mb-2">3. Print Image</h2>
            <input type="file" id="image-file" accept="image/*" class="w-full text-sm">
            <button id="btn-image" class="w-full bg-blue-500 text-white py-2 px-4 rounded-md font-semibold hover:bg-blue-600">
                Print Base64 Image
            </button>
            <p class="text-xs text-gray-500">Note: This reads the image file, converts it to Base64, and sends it.</p>
        </div>
        
    </div>
</div>
`;

// --- Logic Binding ---

const statusDiv = document.querySelector('#status');

// Helper function to update status
function updateStatus(message, isError = false) {
    console.log(message);
    statusDiv.textContent = message;
    statusDiv.className = isError
        ? 'mb-4 p-3 rounded-md bg-red-100 text-red-700 font-mono text-sm break-words'
        : 'mb-4 p-3 rounded-md bg-blue-100 text-blue-700 font-mono text-sm break-words';
}

// Printer check helper
function checkPrinter() {
    if (!GcPrinter) {
        updateStatus('Error: SDK failed to initialize. Check console.', true);
        return false;
    }
    return true;
}

// 1. Print HTML
document.querySelector('#btn-html').addEventListener('click', async () => {
    if (!checkPrinter()) return;
    const html = document.querySelector('#html-content').value;
    updateStatus('Sending HTML...');
    try {
        const msg = await GcPrinter.printHtml(html);
        updateStatus(`HTML Print Success: ${msg}`);
    } catch (e) {
        updateStatus(`HTML Print Error: ${e.message}`, true);
    }
});

// 2. Print PDF
document.querySelector('#btn-pdf').addEventListener('click', async () => {
    if (!checkPrinter()) return;
    const fileInput = document.querySelector('#pdf-file');
    const file = fileInput.files[0];
    if (!file) {
        updateStatus('Error: Please select a PDF file first.', true);
        return;
    }
    updateStatus('Sending PDF file...');
    try {
        const msg = await GcPrinter.printPdf(file);
        updateStatus(`PDF Print Success: ${msg}`);
    } catch (e) {
        updateStatus(`PDF Print Error: ${e.message}`, true);
    }
});

// 3. Print Base64 Image
document.querySelector('#btn-image').addEventListener('click', () => {
    if (!checkPrinter()) return;
    const fileInput = document.querySelector('#image-file');
    const file = fileInput.files[0];
    if (!file) {
        updateStatus('Error: Please select an image file first.', true);
        return;
    }
    updateStatus('Reading file and converting to Base64...');

    const reader = new FileReader();
    reader.onload = async (e) => {
        try {
            // e.target.result is 'data:image/png;base64,iVBORw0KG...'
            // We need to remove the 'data:[...];base64,' prefix
            const base64String = e.target.result.split(',')[1];
            updateStatus('Sending Base64 Image string...');
            const msg = await GcPrinter.printBase64Image(base64String);
            updateStatus(`Image Print Success: ${msg}`);
        } catch (e) {
            updateStatus(`Image Print Error: ${e.message}`, true);
        }
    };
    reader.onerror = () => {
        updateStatus('Error: Failed to read image file.', true);
    };
    reader.readAsDataURL(file); // Read as Data URL
});