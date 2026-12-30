// Projects listed on /fellowship. Based on the "Bitcoin Projects DB" Google
// Sheet (types Project and Product with a public repository), plus libraries
// Bitshala fellows have worked on. The table shows
// PROJECTS_PER_PAGE at a time, in this order.
export interface DevProject {
  name: string;
  desc: string;
  repo: string;
  skills: string[];
  community?: string;
  // Site path. Projects without one get a tile with their initial.
  logo?: string;
}

export const PROJECTS_PER_PAGE = 10;

const logo = (file: string) => `/apprenticeship/${file}`;

export const devProjects: DevProject[] = [
  { name: "Bitcoin Core", desc: "The reference implementation of the Bitcoin protocol.", repo: "https://github.com/bitcoin/bitcoin", skills: ["C++"], community: "https://web.libera.chat/#bitcoin-core-dev", logo: logo("bitcoin_core.png") },
  { name: "Lightning Development Kit", desc: "A complete Lightning implementation packaged as an SDK.", repo: "https://github.com/lightningdevkit/rust-lightning", skills: ["Rust"], community: "https://discord.com/invite/5AcknnMfBw", logo: logo("ldk.png") },
  { name: "Bitcoin Development Kit", desc: "Seamlessly build cross-platform wallets.", repo: "https://github.com/bitcoindevkit/bdk", skills: ["Rust"], community: "https://discord.com/invite/dstn4dQ", logo: logo("bdk.png") },
  { name: "Lightning Network Daemon", desc: "A Golang implementation and the most widely run full node on the Lightning Network.", repo: "https://github.com/lightningnetwork/lnd", skills: ["Go"], logo: logo("lnd.png") },
  { name: "Core Lightning", desc: "A lightweight, highly customizable and standard compliant implementation of the Lightning protocol written in C.", repo: "https://github.com/ElementsProject/lightning", skills: ["C"], community: "https://discord.gg/w27fMFESMN", logo: logo("core-lightning.png") },
  { name: "Stratum V2", desc: "Next-generation pooled mining protocol with encrypted connections that lets miners build their own block templates.", repo: "https://github.com/stratum-mining/stratum", skills: ["Rust"], community: "https://discord.gg/fsEW23wFYs", logo: logo("stratum.png") },
  { name: "Fedimint", desc: "A modular protocol to custody and transact bitcoin in a community context.", repo: "https://github.com/fedimint/fedimint", skills: ["Rust"], community: "https://discord.com/invite/Jq5dE2NhEd", logo: logo("fedimint.png") },
  { name: "BTCPay Server", desc: "Free, open-source and self-hosted Bitcoin payment processor.", repo: "https://github.com/btcpayserver/btcpayserver", skills: ["C#"], community: "https://t.me/btcpayserver", logo: logo("btc-pay.png") },
  { name: "Cashu Development Kit", desc: "A collection of Rust crates for building Cashu wallets and mints.", repo: "https://github.com/cashubtc/cdk", skills: ["Rust"], community: "https://matrix.to/#/#cdk:matrix.cashu.space", logo: logo("projects/cashubtc.webp") },
  { name: "Utreexo", desc: "A compact alternative to the UTXO set that lets full nodes verify the UTXOs being spent in a transaction.", repo: "https://github.com/utreexo/utreexod", skills: ["Go"], community: "https://discord.gg/6jRY2hqf3G", logo: logo("projects/utreexo.webp") },
  { name: "Floresta", desc: "A lightweight Bitcoin full node written in Rust, powered by Utreexo.", repo: "https://github.com/getfloresta/Floresta", skills: ["Rust"], community: "https://discord.com/invite/5Wj8fjjS93", logo: logo("projects/getfloresta.webp") },
  { name: "SeedSigner", desc: "DIY, offline, air-gapped Bitcoin transaction signing device built from off-the-shelf components.", repo: "https://github.com/SeedSigner/seedsigner", skills: ["Python"], community: "https://t.me/joinchat/GHNuc_nhNQjLPWsS" },
  { name: "Bitcoinfuzz", desc: "Differential fuzzing of Bitcoin protocol implementations and libraries.", repo: "https://github.com/bitcoinfuzz/bitcoinfuzz", skills: ["C++"], community: "https://github.com/bitcoinfuzz/bitcoinfuzz/discussions", logo: logo("projects/bitcoinfuzz.webp") },
  { name: "Stable Channels", desc: "Peer-to-peer stable channels on the Lightning Network.", repo: "https://github.com/toneloc/stable-channels", skills: ["Rust", "Swift"], community: "https://t.me/+jvZKrdM6XZFjZGMx" },
  { name: "Shroud Wallet", desc: "A non-custodial, Bitcoin-only mobile wallet with support for Silent Payments (BIP-352).", repo: "https://github.com/CypherCommons/shroud", skills: ["TypeScript"], logo: logo("projects/cyphercommons.webp") },
  { name: "Coinswap", desc: "Functioning, minimal-viable binaries and libraries to perform a trustless, p2p Maxwell-Belcher Coinswap Protocol.", repo: "https://github.com/citadel-foss/openswap", skills: ["Rust"], logo: logo("yinyang.webp") },

  { name: "Validating Lightning Signer", desc: "Improves Lightning security with fully validated remote signing.", repo: "https://gitlab.com/lightning-signer/validating-lightning-signer", skills: ["Rust"], logo: logo("vls.png") },
  { name: "Eclair", desc: "A Scala implementation of the Lightning Network, focusing on the mobile use case.", repo: "https://github.com/ACINQ/eclair", skills: ["Scala"], logo: logo("eclair.png") },
  { name: "Libsecp256k1", desc: "Optimized C library for elliptic curve operations on secp256k1.", repo: "https://github.com/bitcoin-core/secp256k1", skills: ["C"], logo: logo("secp256k1.png") },
  { name: "Rust Bitcoin Library", desc: "A series of projects to implement various Bitcoin protocols in Rust.", repo: "https://github.com/rust-bitcoin/rust-bitcoin", skills: ["Rust"], logo: logo("rust-btc.png") },
  { name: "Silent Payment Library", desc: "A TypeScript wallet library implementing all the silent-payment primitives.", repo: "https://github.com/Bitshala-Incubator/silent-pay", skills: ["TypeScript"], community: "https://discord.gg/yHkd8bKRDU", logo: logo("bitlogo.webp") },
  { name: "Silent Payment Indexer", desc: "An indexer that serves silent payment indexes to wallets.", repo: "https://github.com/CypherCommons/shroud-indexer", skills: ["TypeScript"], community: "https://discord.gg/yHkd8bKRDU", logo: logo("bitlogo.webp") },
  { name: "silentpayments.xyz", desc: "Community site explaining Silent Payments, which make receiving Bitcoin easier while preserving your privacy.", repo: "https://github.com/sethforprivacy/silentpaymentsxyz", skills: ["Docs"], community: "https://discord.com/invite/BExA2YGsgY" },
  { name: "Bitcoin Knots", desc: "A Bitcoin full node and wallet derived from Bitcoin Core.", repo: "https://github.com/bitcoinknots/bitcoin", skills: ["C++"], community: "https://discord.com/invite/3Ccegp9YrU", logo: logo("projects/bitcoinknots.webp") },
  { name: "ASMap", desc: "Maps IP address ranges to the Autonomous Systems they belong to, for use in Bitcoin Core.", repo: "https://github.com/bitcoin-core/asmap-data", skills: ["Shell"], logo: logo("projects/bitcoin-core.webp") },
  { name: "BOLT 12", desc: "A proposed upgrade to the Lightning Network specification, adding reusable payment offers.", repo: "https://github.com/lightning/bolts", skills: ["Specification"], community: "https://discord.com/invite/Ay7UMqZu4m", logo: logo("projects/lightning.webp") },
  { name: "Lampo", desc: "An experimental implementation of a tiny Lightning node.", repo: "https://github.com/vincenzopalazzo/lampo.rs", skills: ["Rust"], community: "https://discord.com/invite/j2QNJHxh8J" },
  { name: "Smite", desc: "A coverage-guided fuzzing framework for Lightning Network implementations, derived from fuzzamoto.", repo: "https://github.com/lnfuzz/smite", skills: ["Rust"], logo: logo("projects/lnfuzz.webp") },
  { name: "Ark Labs", desc: "Building open, programmable finance on Bitcoin.", repo: "https://github.com/ArkLabsHQ", skills: ["Go", "TypeScript"], logo: logo("projects/arklabshq.webp") },
  { name: "Spark", desc: "A Bitcoin layer 2 protocol.", repo: "https://github.com/buildonspark/spark", skills: ["Go", "TypeScript"], community: "https://x.com/spark", logo: logo("projects/buildonspark.webp") },
  { name: "L402", desc: "An HTTP-based payment flow built on the 402 \"Payment Required\" standard, no browser needed.", repo: "https://github.com/l402-protocol/l402", skills: ["TypeScript"], community: "https://discord.com/invite/2tPYBgWzQm", logo: logo("projects/l402-protocol.webp") },
  { name: "Alby Hub", desc: "Self-custodial Lightning node and wallet that connects to other apps through Nostr Wallet Connect (NWC).", repo: "https://github.com/getAlby/hub", skills: ["Go"], community: "https://t.me/getalby", logo: logo("projects/getalby.webp") },
  { name: "Braidpool", desc: "A scalable peer-to-peer Bitcoin mining pool with support for hashrate futures.", repo: "https://github.com/braidpool/braidpool", skills: ["Rust", "Python"], community: "https://discord.com/invite/pZYUDwkpPv", logo: logo("projects/braidpool.webp") },
  { name: "P2Pool", desc: "A decentralized Bitcoin mining pool that operates without a central server.", repo: "https://github.com/p2pool/p2pool", skills: ["Python"], logo: logo("projects/p2pool.webp") },
  { name: "Demand", desc: "A Stratum V2 Bitcoin mining pool.", repo: "https://github.com/dmnd-pool/dmnd-client", skills: ["Rust"], logo: logo("projects/dmnd-pool.webp") },
  { name: "Krux", desc: "Open-source signing device firmware for Bitcoin.", repo: "https://github.com/selfcustody/krux", skills: ["Python"], community: "https://t.me/KruxDIY", logo: logo("projects/selfcustody.webp") },
  { name: "Kern", desc: "Explores the ESP32-P4 as a platform for air-gapped Bitcoin signatures and cryptography.", repo: "https://github.com/odudex/Kern", skills: ["C"], community: "https://t.me/kern_custody" },
  { name: "Bitcoin Vision", desc: "Offline image scanners that read handwritten BIP39 seed words and Penlock shares from a photo.", repo: "https://github.com/LLFourn/bitcoin-vision", skills: ["Rust"] },
  { name: "rawBit", desc: "A visual, node-based editor for constructing and understanding Bitcoin transactions.", repo: "https://github.com/rawBit-io/rawbit", skills: ["TypeScript"] },
  { name: "CryoBrick", desc: "Air-gapped cold storage on a feature phone.", repo: "https://github.com/cryobrick", skills: ["JavaScript"], community: "https://discord.com/invite/YGCXhfkbsA", logo: logo("projects/cryobrick.webp") },
  { name: "SatSigner", desc: "Privacy-first mobile Bitcoin signer and wallet with full UTXO control.", repo: "https://github.com/satsigner/satsigner", skills: ["TypeScript"], community: "https://matrix.to/#/#satsigner-contributors:matrix.org", logo: logo("projects/satsigner.webp") },
  { name: "Sparrow Wallet", desc: "A desktop Bitcoin wallet focused on security and privacy.", repo: "https://github.com/sparrowwallet/sparrow", skills: ["Java"], community: "https://t.me/SparrowWallet", logo: logo("projects/sparrowwallet.webp") },
  { name: "Cove", desc: "A simple yet powerful Bitcoin mobile wallet built on top of BDK.", repo: "https://github.com/bitcoinppl/cove", skills: ["Rust", "Kotlin"], logo: logo("projects/bitcoinppl.webp") },
  { name: "ZEUS", desc: "A self-custodial, open-source Bitcoin wallet.", repo: "https://github.com/ZeusLN/zeus", skills: ["TypeScript"], community: "https://t.me/ZeusLN", logo: logo("projects/zeusln.webp") },
  { name: "Bull Bitcoin", desc: "A Bitcoin wallet and exchange app.", repo: "https://github.com/SatoshiPortal/bullbitcoin-mobile", skills: ["Dart"], community: "https://t.me/bullbitcoinofficial", logo: logo("projects/satoshiportal.webp") },
  { name: "Bisq", desc: "Buy and sell bitcoin for fiat privately over a peer-to-peer network. No registration required.", repo: "https://github.com/bisq-network/bisq", skills: ["Java"], community: "https://bisq.community/", logo: logo("projects/bisq-network.webp") },
  { name: "Jam", desc: "A front-end for JoinMarket, the peer-to-peer marketplace for collaborative transactions.", repo: "https://github.com/joinmarket-webui/jam", skills: ["TypeScript"], community: "https://matrix.to/#/#jam:bitcoin.kyoto", logo: logo("projects/joinmarket-webui.webp") },
  { name: "Twelve Cash", desc: "A simple way to share your bitcoin payment info with the world.", repo: "https://github.com/ATLBitLab/twelvecash", skills: ["TypeScript"], community: "https://github.com/ATLBitLab/twelvecash/discussions", logo: logo("projects/atlbitlab.webp") },
  { name: "256D", desc: "Instant payments from bitcoin to UPI.", repo: "https://gitlab.com/thevikas/thatfrontend", skills: [] },
  { name: "Fedi", desc: "A private Bitcoin wallet for communities.", repo: "https://github.com/fedixyz/fedi", skills: ["TypeScript", "Rust"], community: "https://t.me/fedibtc", logo: logo("projects/fedixyz.webp") },

  { name: "Cashu Protocol (NUTs)", desc: "The specifications that Cashu wallets and mints implement: an open Chaumian ecash protocol for Bitcoin.", repo: "https://github.com/cashubtc/nuts", skills: ["Specification"], community: "https://t.me/CashuBTC", logo: logo("projects/cashubtc.webp") },
  { name: "Nutshell", desc: "The reference Cashu mint, with a command-line wallet.", repo: "https://github.com/cashubtc/nutshell", skills: ["Python"], community: "https://t.me/CashuBTC", logo: logo("projects/cashubtc.webp") },
  { name: "cashu-ts", desc: "A library for building Cashu wallets.", repo: "https://github.com/cashubtc/cashu-ts", skills: ["TypeScript"], community: "https://t.me/CashuBTC", logo: logo("projects/cashubtc.webp") },
  { name: "Coco", desc: "A modular toolkit for building Cashu wallets and apps, handling proofs, mint sync and state.", repo: "https://github.com/cashubtc/coco", skills: ["TypeScript"], community: "https://t.me/CashuBTC", logo: logo("projects/cashubtc.webp") },
  { name: "Cashu.me", desc: "An open-source Cashu ecash wallet for iOS, Android and the web.", repo: "https://github.com/cashubtc/wallet", skills: ["Kotlin", "Swift"], community: "https://t.me/CashuMe", logo: logo("projects/cashubtc.webp") },
  { name: "Numo", desc: "Android point-of-sale app that accepts Cashu ecash by tap-to-pay and Lightning by QR code.", repo: "https://github.com/cashubtc/Numo", skills: ["Kotlin"], community: "https://x.com/numopayapp", logo: logo("projects/cashubtc.webp") },
  { name: "Orchard", desc: "A dashboard for running a Cashu mint, plus its Bitcoin and Lightning nodes.", repo: "https://github.com/cashubtc/orchard", skills: ["TypeScript"], community: "https://x.com/CashuOrchard", logo: logo("projects/cashubtc.webp") },
  { name: "Sovran", desc: "A Cashu-based mobile Bitcoin wallet.", repo: "https://github.com/SovranBitcoin/Sovran", skills: ["TypeScript"], logo: logo("projects/sovranbitcoin.webp") },

  { name: "Nostr", desc: "An open, decentralized protocol for censorship-resistant social media.", repo: "https://github.com/nostr-protocol/nostr", skills: ["Specification"], logo: logo("projects/nostr-protocol.webp") },
  { name: "Nostr Dev Kit", desc: "Libraries for building Nostr software in Rust, Python, Kotlin, Swift and WebAssembly. Formerly rust-nostr.", repo: "https://github.com/nostrdevkit/nostr", skills: ["Rust"], community: "https://matrix.to/#/#nostrdevkit:matrix.org", logo: logo("projects/nostrdevkit.webp") },
  { name: "strfry", desc: "A relay for the Nostr protocol.", repo: "https://github.com/hoytech/strfry", skills: ["C++"], community: "https://t.me/strfry_users" },
  { name: "Damus", desc: "A Nostr client for iOS.", repo: "https://github.com/damus-io/damus", skills: ["Swift"], community: "https://x.com/damusapp", logo: logo("projects/damus-io.webp") },
  { name: "Primal", desc: "A Nostr client for Android.", repo: "https://github.com/PrimalHQ/primal-android-app", skills: ["Kotlin"], community: "https://primal.net/primal", logo: logo("projects/primalhq.webp") },
  { name: "Amethyst", desc: "A Nostr client for Android and desktop with a built-in Cashu wallet.", repo: "https://github.com/vitorpamplona/amethyst", skills: ["Kotlin"] },
  { name: "Flotilla", desc: "A Discord-like Nostr client based on the idea of \"relays as groups\".", repo: "https://gitea.coracle.social/coracle/flotilla", skills: [], community: "https://app.flotilla.social/join?r=meta.spaces.coracle.social&c=LE7S3IA2" },
  { name: "Zapstore", desc: "A Nostr-based app store designed for Bitcoin-native apps.", repo: "https://github.com/zapstore/zapstore", skills: ["Kotlin"], community: "https://signal.group/#CjQKIK20nMOglqNT8KYw4ZeyChsvA14TTcjtjuC2VF6j6nB5EhDLZ7pQHvOeopr36jq431ow", logo: logo("projects/zapstore.webp") },
  { name: "Formstr", desc: "A decentralized forms app on Nostr that lets you custody your own data.", repo: "https://github.com/formstr-hq/nostr-forms", skills: ["TypeScript"], community: "https://signal.group/#CjQKIGHSAUZqAspMgPv4oLE9dQVxjDo8NevFguBeaWsTeIJmEhB3FRStllZVHqpXsMhZ7NwF", logo: logo("projects/formstr-hq.webp") },
  { name: "Shopstr", desc: "A Nostr marketplace for buying and selling with Bitcoin.", repo: "https://github.com/shopstr-eng/shopstr", skills: ["TypeScript"], community: "https://njump.me/npub15dc33fyg3cpd9r58vlqge2hh8dy6hkkrjxkhluv2xpyfreqkmsesesyv6e", logo: logo("projects/shopstr-eng.webp") },
  { name: "Mostro", desc: "A non-custodial peer-to-peer Lightning exchange built on Nostr.", repo: "https://github.com/MostroP2P/mostro", skills: ["Rust"], community: "https://t.me/MostroP2P", logo: logo("projects/mostrop2p.webp") },
  { name: "Nostr Components", desc: "Take Nostr content beyond Nostr clients: embed it anywhere on the internet.", repo: "https://github.com/saiy2k/nostr-components", skills: ["JavaScript"], community: "https://t.me/+qOGo1CZUhhJhZGY1" },
  { name: "Divine", desc: "A short-form looping video app built on Nostr, for human-made content.", repo: "https://github.com/divinevideo/divine-mobile", skills: ["Dart"], community: "https://discord.gg/d6HpB6XnHp", logo: logo("projects/divinevideo.webp") },
  { name: "BitChat", desc: "A peer-to-peer messenger that works offline over Bluetooth mesh and online over Nostr, with no accounts.", repo: "https://github.com/permissionlesstech/bitchat", skills: ["Swift"], community: "https://github.com/permissionlesstech/bitchat/discussions", logo: logo("projects/permissionlesstech.webp") },
  { name: "Epoch Shield", desc: "Secure messaging with separate encrypted spaces, over Nostr.", repo: "https://github.com/psam21/nip-ees-core", skills: ["TypeScript"] },
  { name: "ContextVM", desc: "A transport layer for MCP over the Nostr network.", repo: "https://github.com/ContextVM/sdk", skills: ["TypeScript"], community: "https://signal.group/#CjQKIOgvfFJf8ZFZ1SsMx7teFqNF73sZ9Elaj_v5i6RSjDHmEhAB3wO1Rg-0gLNdusnb3wLR", logo: logo("projects/contextvm.webp") },
  { name: "Routstr", desc: "A decentralized marketplace for AI inference, using Nostr for discovery and Cashu for payments.", repo: "https://github.com/Routstr/routstr-core", skills: ["Python"], community: "https://x.com/routstrai", logo: logo("projects/routstr.webp") },
  { name: "MeshLLM", desc: "A peer-to-peer inference network that pools spare GPUs and memory to run open AI models through one OpenAI-compatible API.", repo: "https://github.com/Mesh-LLM/mesh-llm", skills: ["Rust"], community: "https://discord.gg/goose-oss", logo: logo("projects/mesh-llm.webp") },
  { name: "Open Intelligence Kit", desc: "An open-source Rust SDK for adding AI agents to apps and devices, using any model or provider.", repo: "https://github.com/aaif-goose/goose", skills: ["Rust"], community: "https://discord.gg/P8DUYupc8Z", logo: logo("projects/aaif-goose.webp") },
];
