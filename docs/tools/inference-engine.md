# Inference engine

**ihengine** is lowAI's own C++17 inference engine for running quantized GGUF
models on hardware you already own. It reads the model, tokenizes the prompt,
plans the run, executes it on CPU or OpenCL, and writes down the evidence —
without Python in the critical path.

Live page: [lowai.org/ihengine.html](https://lowai.org/ihengine.html) ·
Source: [github.com/lordpietre/intelhd-ia](https://github.com/lordpietre/intelhd-ia)

## At a glance

| | |
|---|---|
| Platform | Ubuntu 20.04+ |
| Language | C++17 |
| Models | GGUF v2/v3 |
| CPU | float32 reference + quantized AVX2/OpenMP |
| GPU | OpenCL Gen9.5 |
| Version | v0.8.0 |
| Tests | 214/214 C++ tests · 32/32 OpenCL operators validated |
| Memory | 7B/8B in 15 GB RAM, CPU quantized |
| E3-6 GPU promotion | +813% prefill · +551% decode (SmolLM2-135M) |

## From GGUF to tokens

1. **Read the GGUF** — v2/v3 metadata, tensors, alignment, shards and SHA-256.
   No guesses about the architecture.
2. **Tokenize** — byte-level BPE read from the GGUF: GPT-2, Llama-3, SmolLM,
   Qwen2, Refact/OLMo and SPM.
3. **Freeze the plan** — context, batch/ubatch, KV capacity, real quantization
   types and a memory projection.
4. **Execute** — CPU float32 reference, CPU quantized AVX2/OpenMP, or OpenCL
   Gen9.5 kernels.
5. **Write evidence** — tokens, timings, PPL, kernel timeline, JSON artifacts and
   hashes.

## Backends

- **CPU float32** — the correctness floor.
- **CPU quantized** — how 7B/8B fit in 15 GB.
- **OpenCL Gen9.5** — hand-written kernels.
- **Mixture of Experts** — large models, active subsets.

Quantization types: Q3_K, Q4_K, Q6_K, Q8_0, Q5_0, Q5_1, Q4_0 and Q4_1.

## Quick start

The package ships the engine, not the weights. Bring your own `.gguf`.

```bash
# 1 · install the package
sudo apt install ./dist/ihengine_0.8.0-1_amd64.deb
ihengine version
ihengine gpu

# 2 · CPU quantized (recommended for 7B/8B in 15 GB)
ihengine run --model /path/model.gguf --prompt "Hello" \
  --backend cpu --cpu-quantized --context 128 --max-new-tokens 8

# 3 · OpenCL on a GPU that does not advertise FP16
IH_OPENCL_HALF_STORAGE=1 ihengine run --model /path/model.gguf \
  --prompt "Hello" --backend opencl_gen9 --context 128 --max-new-tokens 8
```

## What works, what doesn't

The lab keeps the failures next to the wins. A route that runs is not the same as
a route that pays.

- **OpenCL on small models** — the E3-6 promotion confirmed +813% prefill and
  +551% decode against the scalar CPU reference.
- **CPU quantized** — the practical path for 7B/8B on a 15 GB host.
- **N-grams (literal)** — confirmed +86% decode with identical output.
- **OpenCL NEO (llama.cpp)** — runs, but does not pay on this host.
- **Vulkan, speculative decoding** — discarded after measurement.
- **HET scheduler** — contracts and planner exist; hybrid decode is negative and
  opt-in.

Known limits:

- The 4 GB K2200 cannot fit 7B/8B Q4; use CPU quantized.
- Q3_K on the GPU fits but is slower than CPU Q4 in the tested model.
- Layer offload is not implemented.
- New architectures such as Gemma 4 and Qwen3.5 are not integrated yet.
- The project license is pending.
- CPU decode is below llama.cpp (~0.5× on 7B/8B at 12 threads).

## Method

A tok/s without a paired campaign, a quality gate and declared conditions is not
a result — it is an anecdote. Each campaign has a frozen, validated plan;
preflight blocks on device mismatch or altered hashes; variants are compared
inside the same run; and failures are archived instead of erased.

> Traceability rules over optimization.

## Read next

- [Context Management Systems](#/tools/context-management-systems)
- [Why lowAI](#/why/why)
- [lowai.org](https://lowai.org)
