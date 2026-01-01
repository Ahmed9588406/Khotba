class ResamplerProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    this.targetRate = (options.processorOptions && options.processorOptions.targetRate) || 16000;
    this.inputRate = sampleRate; // sampleRate is global in AudioWorkletProcessor
    this.ratio = this.inputRate / this.targetRate;
    this._buffer = new Float32Array(0);
    this._port = this.port;
  }

  // simple linear resampling implementation
  _appendBuffer(newData) {
    const tmp = new Float32Array(this._buffer.length + newData.length);
    tmp.set(this._buffer, 0);
    tmp.set(newData, this._buffer.length);
    this._buffer = tmp;
  }

  _resampleChunk() {
    const inBuf = this._buffer;
    const inLength = inBuf.length;
    const outLength = Math.floor(inLength / this.ratio);
    if (outLength <= 0) return null;
    const out = new Float32Array(outLength);
    for (let i = 0; i < outLength; i++) {
      const idx = i * this.ratio;
      const idxFloor = Math.floor(idx);
      const idxFrac = idx - idxFloor;
      const s0 = inBuf[idxFloor] || 0;
      const s1 = inBuf[idxFloor + 1] || 0;
      out[i] = s0 + (s1 - s0) * idxFrac;
    }
    // remove consumed samples
    const consumed = Math.round(outLength * this.ratio);
    this._buffer = inBuf.subarray(consumed);
    return out;
  }

  _floatTo16BitPCM(float32Array) {
    const l = float32Array.length;
    const buffer = new ArrayBuffer(l * 2);
    const view = new DataView(buffer);
    let offset = 0;
    for (let i = 0; i < l; i++, offset += 2) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      s = s < 0 ? s * 0x8000 : s * 0x7fff;
      view.setInt16(offset, s, true);
    }
    return buffer;
  }

  process(inputs /*, outputs, parameters */) {
    const input = inputs[0];
    if (input && input[0] && input[0].length > 0) {
      // mono channel
      this._appendBuffer(input[0]);
      // produce as many output chunks as possible
      const chunk = this._resampleChunk();
      if (chunk && chunk.length > 0) {
        const ab = this._floatTo16BitPCM(chunk);
        // Transfer the ArrayBuffer to the main thread
        this.port.postMessage({audio: ab}, [ab]);
      }
    }
    return true;
  }
}

registerProcessor('resampler-processor', ResamplerProcessor);
