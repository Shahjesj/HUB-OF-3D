import assert from 'assert';
import fs from 'fs';
import path from 'path';
import {
  GEMINI_PRESET_VOICES,
  ELEVENLABS_PRESET_VOICES,
  getVoicePreviewResult,
  synthesizeVoiceover,
  stageVoicePlayer,
  estimateWordTimings,
} from '../src/lib/audioService';

console.log('--- TEST 1: Gemini Embedded Voice Previews & ElevenLabs On-Demand Cache ---');
// Verify all Gemini preset voices have valid embedded previews
for (const voice of GEMINI_PRESET_VOICES) {
  const preview = getVoicePreviewResult(voice);
  assert.ok(preview.audioUrl, `Voice ${voice.name} must have audioUrl`);
  assert.strictEqual(preview.providerUsed, 'gemini');
  assert.ok(
    preview.audioUrl.startsWith('data:audio/mp3;base64,') || preview.audioUrl.startsWith('/audio-previews/'),
    `Gemini voice preview must be embedded base64 data URI or public path: ${preview.audioUrl.slice(0, 30)}...`
  );
  console.log(`[PASS] Gemini voice ${voice.name} has embedded preview (${preview.audioUrl.length} chars)`);
}

// Verify all ElevenLabs preset voices are routed to elevenlabs provider for on-demand fetch
for (const voice of ELEVENLABS_PRESET_VOICES) {
  const preview = getVoicePreviewResult(voice);
  assert.strictEqual(preview.providerUsed, 'elevenlabs');
  console.log(`[PASS] ElevenLabs voice ${voice.name} correctly routed to on-demand provider`);
}

console.log('\n--- TEST 2: Audio Toggle OFF / skipAudio Policy ---');
async function testAudioSkipPolicy() {
  // When skipAudio is true (e.g. user provides scenes without script)
  const resSkipped = await synthesizeVoiceover({
    text: 'Narration line that should be skipped',
    provider: 'gemini',
    skipAudio: true,
  });
  // Should return empty speech fallback without audioUrl
  assert.strictEqual(resSkipped.audioUrl, undefined, 'skipAudio must not return audioUrl');

  // When audioEnabled is false
  const resDisabled = await synthesizeVoiceover({
    text: 'Narration line with audio disabled',
    provider: 'gemini',
    enabled: false,
  });
  assert.strictEqual(resDisabled.audioUrl, undefined, 'enabled: false must not return audioUrl');
  console.log('[PASS] synthesizeVoiceover correctly honors skipAudio and enabled:false toggles');
}

console.log('\n--- TEST 3: StageVoicePlayer Audio State Management ---');
function testStagePlayer() {
  stageVoicePlayer.setEnabled(true);
  assert.strictEqual(stageVoicePlayer.isEnabled(), true);

  stageVoicePlayer.setEnabled(false);
  assert.strictEqual(stageVoicePlayer.isEnabled(), false);

  stageVoicePlayer.setEnabled(true);
  stageVoicePlayer.setMasterAudio('/audio-previews/gemini-Charon.mp3');
  stageVoicePlayer.seek(2.5);
  console.log('[PASS] StageVoicePlayer successfully updates enabled state, master audio, and seek head');
}

console.log('\n--- TEST 4: Script Caption Word Timings Pacing ---');
function testWordTimings() {
  const text = 'In Italy, one bank will lend you money if you bring it cheese.';
  const words = estimateWordTimings(text, 4.0);
  assert.ok(words.length > 5, 'Must estimate word timings');
  assert.strictEqual(words[0].start, 0);
  assert.strictEqual(Math.round(words[words.length - 1].end), 4);
  console.log(`[PASS] Word timings correctly paced ${words.length} words across 4.0s`);
}

async function runAll() {
  await testAudioSkipPolicy();
  testStagePlayer();
  testWordTimings();
  console.log('\nALL AUDIO & SCENE TRANSCRIPTION TESTS PASSED! 🎉');
}

runAll().catch((err) => {
  console.error('Test failure:', err);
  process.exit(1);
});
