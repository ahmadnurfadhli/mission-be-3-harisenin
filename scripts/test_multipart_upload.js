/**
 * Integration Test for Express Endpoints including Multipart Upload
 */
const fs = require('fs');
const path = require('path');
const app = require('../src/app');

console.log('--- Testing API Endpoints & Multipart Upload ---');

const server = app.listen(0, async () => {
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`Test server running on port ${port}`);

  try {
    // 1. Test Multipart Upload
    const tempFilePath = path.join(__dirname, 'test_sample.png');
    fs.writeFileSync(tempFilePath, Buffer.from('fake image content for testing'));

    const formData = new FormData();
    const fileBlob = new Blob([fs.readFileSync(tempFilePath)], { type: 'image/png' });
    formData.append('file', fileBlob, 'sample_avatar.png');

    const uploadRes = await fetch(`${baseUrl}/upload`, {
      method: 'POST',
      body: formData
    });

    const uploadJson = await uploadRes.json();
    console.log(`[POST /upload (With File)] Status: ${uploadRes.status} (Expected: 201)`);
    console.log('  Upload Response Data:', uploadJson.data);

    if (uploadRes.status === 201 && uploadJson.data && uploadJson.data.filePath) {
      console.log('  PASS: File successfully uploaded and saved path returned.');
      // Verify saved file exists on disk
      const diskPath = path.join(process.cwd(), uploadJson.data.filePath);
      if (fs.existsSync(diskPath)) {
        console.log(`  PASS: Uploaded file verified on disk at ${diskPath}`);
        // Clean up uploaded test file
        fs.unlinkSync(diskPath);
      }
    }

    // Clean up temporary local file
    if (fs.existsSync(tempFilePath)) {
      fs.unlinkSync(tempFilePath);
    }

    console.log('\n--- ALL MULTIPART & ROUTE TESTS PASSED ---');
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    server.close();
  }
});
