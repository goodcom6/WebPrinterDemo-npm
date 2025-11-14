# Example: npm-demo

This is an example of a modern web project built with [Vite](https://vitejs.dev/), demonstrating how to import and use the SDK from the `npm` package `goodcom-web-printer`.
If you want to import the printer SDK directly instead of using npm, please refer [here](https://github.com/goodcom6/HtmlPrinterDemo).

<p float="left">
  <img src="images/demoUi.png" width="50%" />
  <img src="images/Receipt.png" width="25%" />
</p>


## How to Run

1. **Ensure Printer Service is Running**: Make sure the Goodcom printer service is running on your pos

2. **Install Dependencies**: Open a terminal in the `npm-demo` directory and run:

   ```cmd
   npm install
   ```

3. **Start the Dev Server**:

   ```cmd
   npm run dev
   ```

4. **Access the Project**: Open the address shown in your terminal (usually `http://localhost:5173`) in your browser.

5. **Test Printing**: Click the different buttons on the page to test the printing functions.

## Key Code Explanation

The core logic is in `src/main.js` (or `main.js`):

**1. Import the SDK**

We use the ES module `import` syntax to import the `GcPrinter` instance class from the `goodcom-web-printer` package.

```javascript
import './style.css';
// Import from the NPM package
import { GcPrinter } from 'goodcom-web-printer';

// ... Page DOM structure ...
document.querySelector('#app').innerHTML = `
  <!-- ... HTML ... -->
`;

// --- Logic Binding ---

// Get the status display element
const statusDiv = document.querySelector('#status');

// ...

// 2. Bind the 'Print Base64 Image' button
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

// ... Logic for other buttons is similar ...
```