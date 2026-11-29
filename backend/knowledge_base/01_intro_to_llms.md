# AI Engineering Knowledge Base: Document 01

## Document Title: Introduction to Large Language Models
**Document ID:** KB-LLM-001  
**Category:** Foundational AI Systems  
**Author:** Nexus AI Architecture Group  
**Target Release:** 2026 Enterprise Edition  

---

### 1. Architectural Foundations of Large Language Models

Large Language Models (LLMs) are high-capacity autoregressive neural network architectures predominantly built upon the Transformer model architecture introduced by Vaswani et al. Modern production LLMs leverage a decoder-only configuration featuring multi-head self-attention mechanisms, causal attention masking, positional embeddings (such as Rotary Position Embeddings or RoPE), and SwiGLU activation functions across deep stacked layers.

#### The Autoregressive Formulation
The primary task of an autoregressive language model is to model the joint probability distribution over a sequence of discrete tokens \(X = (x_1, x_2, \dots, x_T)\). By applying the chain rule of probability, this joint distribution is factorized as the product of conditional next-token distributions:

\[
P(X) = \prod_{t=1}^T P(x_t \mid x_1, x_2, \dots, x_{t-1}; \Theta)
\]

where \(\Theta\) denotes the learned parameter weights of the neural network. During forward inference, the model projects the final hidden state into a vocabulary-sized logit vector \(z_t \in \mathbb{R}^{|V|}\), which is converted to next-token probabilities through the temperature-scaled softmax operator:

\[
P(x_t = v \mid x_{<t}) = \frac{\exp(z_t(v) / \tau)}{\sum_{j=1}^{|V|} \exp(z_t(j) / \tau)}
\]

Here, \(\tau\) is the decoding temperature parameter. In the Nexus AI production runtime, deterministic factual generation requires setting \(\tau = 0.2\) to minimize token selection entropy and avoid stochastic hallucination.

---

### 2. The Training Triad: Pretraining, SFT, and RLHF

Production LLMs undergo a three-phase training curriculum:
1. **Self-Supervised Pretraining:** Models process trillions of text tokens from web text, codebases, and technical corpora using causal language modeling objectives. This establishes fundamental world knowledge, linguistic syntax, and reasoning primitives.
2. **Supervised Fine-Tuning (SFT):** The base pretrained model is conditioned on curated instruction-response pairs to teach it how to behave as a helpful, aligned assistant rather than a raw document completer.
3. **Reinforcement Learning from Human/AI Feedback (RLHF/RLAIF):** Reward models guide policy gradient optimization (e.g., PPO or Direct Preference Optimization / DPO) to align outputs with helpfulness, accuracy, and safety constraints.

---

### 3. Critical Limitations of Pretrained LLMs

Despite their generative capabilities, standalone LLMs suffer from four fundamental limitations in enterprise environments:
- **Knowledge Cutoff:** A model's internal weights are static post-training; new events, updated product manuals, and internal company documents are invisible to the model.
- **Hallucination:** LLMs prioritize linguistic fluency over factual truth. In the absence of authoritative facts, the model stochastically predicts plausible-sounding but completely fabricated statements.
- **Lack of Traceability:** Internal parametric memory does not provide auditable provenance or page-level citations for generated claims.
- **Data Privacy Concerns:** Direct fine-tuning on sensitive enterprise knowledge risks data leakage through adversarial model extraction or prompt probing.

These intrinsic failure modes necessitate the Retrieval-Augmented Generation (RAG) architecture implemented in Nexus AI.
