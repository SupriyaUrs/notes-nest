import { argv } from 'process';

const PORT = process.env.PORT || 5000;
const BASE_URL = `http://127.0.0.1:${PORT}/api/notes`;

async function runTests() {
  console.log('🚀 Starting API Integration Smoke Tests...');
  let testNoteId = null;

  try {
    // 1. Create a note (POST /api/notes)
    console.log('\n----------------------------------------');
    console.log('Test 1: Create Note (POST /api/notes)');
    const postRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '🧪 Test Note Title',
        description: 'This is a test note description created by automated test script.',
        category: 'Testing',
        priority: 'High',
        color: '#89b4fa'
      })
    });
    
    if (postRes.status !== 201) {
      throw new Error(`Failed to create note, status code: ${postRes.status}`);
    }
    const createdNote = await postRes.json();
    console.log('✅ Note created successfully:', createdNote);
    testNoteId = createdNote._id;

    // 2. Fetch all notes (GET /api/notes)
    console.log('\n----------------------------------------');
    console.log('Test 2: Get All Notes (GET /api/notes)');
    const getRes = await fetch(BASE_URL);
    if (getRes.status !== 200) {
      throw new Error(`Failed to fetch notes, status code: ${getRes.status}`);
    }
    const notes = await getRes.json();
    console.log(`✅ Fetched ${notes.length} notes.`);
    const found = notes.some(n => n._id === testNoteId);
    if (!found) {
      throw new Error('Created note not found in the list of notes');
    }
    console.log('✅ Created note is present in the list.');

    // 3. Search notes (GET /api/notes/search)
    console.log('\n----------------------------------------');
    console.log('Test 3: Search Notes (GET /api/notes/search?q=🧪)');
    const searchRes = await fetch(`${BASE_URL}/search?q=🧪`);
    if (searchRes.status !== 200) {
      throw new Error(`Failed to search notes, status: ${searchRes.status}`);
    }
    const searchResults = await searchRes.json();
    console.log(`✅ Search returned ${searchResults.length} results.`);
    if (searchResults.length === 0 || searchResults[0]._id !== testNoteId) {
      throw new Error('Search did not return the expected test note');
    }
    console.log('✅ Search successfully matched the test note by prefix/tag.');

    // 4. Toggle Pin (PATCH /api/notes/pin/:id)
    console.log('\n----------------------------------------');
    console.log(`Test 4: Toggle Pin (PATCH /api/notes/pin/${testNoteId})`);
    const pinRes = await fetch(`${BASE_URL}/pin/${testNoteId}`, { method: 'PATCH' });
    if (pinRes.status !== 200) {
      throw new Error(`Failed to pin note, status: ${pinRes.status}`);
    }
    const pinnedNote = await pinRes.json();
    console.log('✅ Pin state toggled:', pinnedNote.pinned);
    if (!pinnedNote.pinned) {
      throw new Error('Note pin property was not set to true');
    }

    // 5. Update note (PUT /api/notes/:id)
    console.log('\n----------------------------------------');
    console.log(`Test 5: Update Note (PUT /api/notes/${testNoteId})`);
    const putRes = await fetch(`${BASE_URL}/${testNoteId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '🧪 Test Note Title (Updated)',
        description: 'Updated test note description.',
        category: 'Testing-Updated'
      })
    });
    
    if (putRes.status !== 200) {
      throw new Error(`Failed to update note, status: ${putRes.status}`);
    }
    const updatedNote = await putRes.json();
    console.log('✅ Note updated successfully:', updatedNote);
    if (updatedNote.title !== '🧪 Test Note Title (Updated)') {
      throw new Error('Updated note title does not match');
    }

    // 6. Get single note detail (GET /api/notes/:id)
    console.log('\n----------------------------------------');
    console.log(`Test 6: Get Single Note (GET /api/notes/${testNoteId})`);
    const singleRes = await fetch(`${BASE_URL}/${testNoteId}`);
    if (singleRes.status !== 200) {
      throw new Error(`Failed to fetch single note, status: ${singleRes.status}`);
    }
    const singleNote = await singleRes.json();
    console.log('✅ Single note details fetched:', singleNote);

    // 7. Delete note (DELETE /api/notes/:id)
    console.log('\n----------------------------------------');
    console.log(`Test 7: Delete Note (DELETE /api/notes/${testNoteId})`);
    const delRes = await fetch(`${BASE_URL}/${testNoteId}`, { method: 'DELETE' });
    if (delRes.status !== 200) {
      throw new Error(`Failed to delete note, status: ${delRes.status}`);
    }
    const delResult = await delRes.json();
    console.log('✅ Delete response payload:', delResult);

    // 8. Confirm deletion (GET /api/notes/:id)
    console.log('\n----------------------------------------');
    console.log(`Test 8: Confirm Deletion (GET /api/notes/${testNoteId})`);
    const confirmRes = await fetch(`${BASE_URL}/${testNoteId}`);
    console.log(`✅ Fetching deleted ID returned status code: ${confirmRes.status} (Expected: 404)`);
    if (confirmRes.status !== 404) {
      throw new Error('Deleted note was still fetchable');
    }
    console.log('✅ Deletion verified successfully.');

    console.log('\n========================================');
    console.log('🎉 ALL INTEGRATION TESTS PASSED SUCCESSFULLY! 🎉');
    console.log('========================================');
  } catch (error) {
    console.error('\n❌ TEST SUITE FAILED:', error.message);
    if (testNoteId) {
      console.log(`Cleaning up test note: ${testNoteId}...`);
      await fetch(`${BASE_URL}/${testNoteId}`, { method: 'DELETE' }).catch(() => {});
    }
    process.exit(1);
  }
}

runTests();
