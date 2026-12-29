/* ==========================================================================
   Deep-Tech Core Fundamentals + 30 Incredible Engineering Blueprints (v3)
   Covers all 10 South India deep-tech domains:
     spacetech, defence, robotics, ev, semiconductors,
     ai, biotech, materials, iiot, cleantech
   Includes:
     - window.DEEPTECH_FUNDAMENTALS: Math/Physics, HW/Systems, FW/SW,
       Tools/Standards, and Real Interview Traps for every domain.
     - window.DEEPTECH_PROJECTS_V2: 30 hiring-grade projects (3 per sector:
       Intermediate, Advanced, Capstone) with Architecture, Core Fundamentals,
       Target Pass/Fail Specs, BOM, Milestones, Proof & Interview Checks.
   ========================================================================== */

window.DEEPTECH_FUNDAMENTALS = {
  spacetech: {
    domain: 'SpaceTech & Launch Systems',
    tagline: 'Mission-critical physics, deterministic flight software, and radiation/link-budget discipline.',
    mathPhysics: [
      'Orbital mechanics: Kepler’s laws, vis-viva equation, Hohmann transfers, Δv budgets',
      'Rigid-body 6-DOF dynamics, inertia tensors, quaternion kinematics (zero gimbal lock)',
      'Thermodynamics & propulsion: Tsiolkovsky rocket equation, Isp, nozzle expansion, C*',
      'RF link budgets: Friis equation, FSPL, Eb/N0, Shannon limit, SNR margin ≥ 6 dB',
    ],
    hardwareSystems: [
      'Redundant flight-computer power rails, brownout detectors, latch-up & ESD protection',
      'Sensors: gyro/accel bias stability, star trackers, sun sensors, magnetorquers & reaction wheels',
      'Structural margins: random vibe (PSD), shock/SRS, thermal vacuum (TVAC) derating',
      'Harnessing, twisted-pair shielding, differential signaling & mass/volume/power (SWaP) budgets',
    ],
    firmwareSoftware: [
      'Hard real-time RTOS / bare-metal flight software (MISRA-C, zero dynamic heap after init)',
      'CRC-16/32, Reed-Solomon FEC, CCSDS / AX.25 binary framing & state-machine fault protection',
      'Extended / Multiplicative Kalman Filtering (EKF/MEKF) for attitude & orbit determination',
      'Watchdog recovery, dual-bank flash bootloaders (A/B safe-mode fallback) & black-box logging',
    ],
    toolsStandards: [
      'STK / GMAT / Orekit (orbit sim), MATLAB/Simulink or Python SciPy (6-DOF GNC)',
      'CCSDS telemetry standards, ECSS / NASA-STD-8719 flight software verification discipline',
      'STM32 / RT-MCU, CAN / SpaceWire / SPI-DMA, Hardware-in-the-Loop (HIL) fault injection',
    ],
    interviewTraps: [
      'Why use error-state/multiplicative quaternion EKF instead of Euler angles or naive additive quaternion updates?',
      'Your flight link has −118 dBm sensitivity and 27 dBm TX power at 433 MHz across 500 km LEO — close the link budget and show where margin fails.',
      'How do you guarantee a watchdog reset never leaves valves or pyros energized during an in-flight brownout?',
    ],
  },
  defence: {
    domain: 'Defence, Radar & Autonomous UAVs',
    tagline: 'Deterministic RF/DSP latency, anti-jam/anti-spoof security, and DO-178C-style verification.',
    mathPhysics: [
      'Signals & DSP: Nyquist, FFT/DFT leakage & windowing, LFM chirp compression, Doppler shift',
      'Detection theory: Neyman-Pearson criterion, ROC curves, Pd vs Pfa, CA/OS-CFAR thresholding',
      'EM & Antennas: phased-array factor, grating lobes, S-parameters (S11/S21), radar range equation (R⁴)',
      'Control & guidance: proportional navigation (PN), PID/LQR, disturbance rejection & wind estimation',
    ],
    hardwareSystems: [
      'High-speed ADC/DAC JESD204B, RF front-end LNA/PA linearity (IIP3, P1dB, noise figure)',
      'FPGA/SoC heterogeneous architectures (Zynq/Artix-7/Kintex) with deterministic AXI-Stream pipelines',
      'MIL-STD-461 EMI/EMC shielding, MIL-STD-810 ruggedization, grounding & lightning surge protection',
      'Redundant flight-controller buses (CAN-FD, dual GPS/compass, optical-flow/VIO backup)',
    ],
    firmwareSoftware: [
      'PX4 / ArduPilot architecture, MAVLink v2 framing, AEAD crypto (AES-GCM / ChaCha20-Poly1305)',
      'Fixed-point DSP math (Q1.15 / Q1.31), overflow saturation, pipelining & AXI backpressure',
      'State-machine failsafes for RF loss, GNSS jamming/spoofing & geo-fence enforcement',
      'Bit-exact co-simulation between Python/MATLAB golden models and SystemVerilog RTL',
    ],
    toolsStandards: [
      'Vivado / Quartus, SystemVerilog, Verilator, ModelSim, GNU Radio & SDR (PlutoSDR/USRP)',
      'Wireshark, pymavlink, Gazebo/SITL, Spectrum Analyzer & Vector Network Analyzer (VNA)',
      'DO-178C / DO-254 traceability mindset & formal requirement-to-test matrices',
    ],
    interviewTraps: [
      'Walk through why radar range scales as R⁴ (not R²) and what 3 dB of LNA noise-figure reduction buys you in range.',
      'How do you prevent integer wrap-around and meet single-cycle throughput inside a pipelined CFAR window in SystemVerilog?',
      'Design a GPS-spoof detector that still flies safely if baro/IMU drift while RF is jammed.',
    ],
  },
  robotics: {
    domain: 'Robotics, Actuators & Embodied AI',
    tagline: 'Closed-loop kinematics, torque control, deterministic perception, and hardware safety interlocks.',
    mathPhysics: [
      'Linear algebra & Lie groups: SO(3)/SE(3) transforms, rotation matrices, DH/screw forward & inverse kinematics',
      'Lagrangian & Newton-Euler rigid-body dynamics, mass/Coriolis/gravity matrices (M, C, g)',
      'Control theory: Bode/Nyquist stability margins, state-space pole placement, LQR & MPC optimization',
      'Probabilistic robotics: Bayes filter, EKF/UKF SLAM, ICP point-cloud registration & factor graphs',
    ],
    hardwareSystems: [
      'BLDC/QDD actuators, planetary gearboxes, backlash, current sensing (inline vs low-side shunt)',
      'Sensors: 14-bit+ magnetic/optical encoders, MEMS IMUs, stereo/RGB-D, 2D/3D LiDAR time-sync',
      'Power distribution, regenerative energy absorption, TVS diodes & hardwired E-stop safety relays',
      'Rigid mechanical design, stiffness-to-weight ratios, bearing preload & thermal limits of motors',
    ],
    firmwareSoftware: [
      'C++17/20 modern systems, ROS 2 DDS QoS profiles, TF2 frames, Nav2 / MoveIt 2 & lifecycle nodes',
      'Field-Oriented Control (FOC): Clarke/Park transforms, SVPWM, current/torque/impedance loops (≥20 kHz)',
      'Real-time comms: CAN/CANopen, EtherCAT, SPI DMA, lock-free ring buffers & deterministic timers',
      'Convex QP solvers (OSQP/qpOASES) for Model Predictive Control (MPC) & collision avoidance',
    ],
    toolsStandards: [
      'Gazebo / Isaac Sim / MuJoCo, RViz2, Foxglove, Eigen, Pinocchio, CasADi',
      'STM32G4 (HRTIM/CORDIC), SolidWorks/URDF/Xacro, Oscilloscope & Logic Analyzer',
      'ISO 10218 / ISO 13849 functional safety concepts (category, PL, safe torque off)',
    ],
    interviewTraps: [
      'Explain why Euler-angle velocity ≠ angular velocity (ω) and why Jacobian singularities blow up IK torque commands.',
      'Your robot arm oscillates when gripping a stiff aluminum fixture vs foam — explain impedance damping and phase lag.',
      'Why does ROS 2 DDS Best-Effort vs Reliable QoS cause silent dropped LiDAR scans over Wi-Fi?',
    ],
  },
  ev: {
    domain: 'EV, Power Electronics & Battery Systems',
    tagline: 'Thermal-electrical physics, HV safety isolation, gate-drive mastery, and automotive reliability.',
    mathPhysics: [
      'Electrochemistry: OCV-SOC hysteresis, 1-RC/2-RC Thevenin equivalent cell models, SEI/capacity fade',
      'Power electronics: volt-second balance, capacitor RMS ripple, switching/conduction loss (I²Rds, Eon/Eoff)',
      'Electric machines: dq-axis PMSM/BLDC torque equation, back-EMF, field weakening & efficiency maps',
      'Thermal physics: R_th networks, transient thermal impedance (Z_th), convective/liquid cooling ΔT',
    ],
    hardwareSystems: [
      '4-layer+ power PCB layout: Kelvin current shunts, minimized gate-drive loop area, creepage & clearance',
      'Gate drivers (bootstrap/isolated), Miller clamping, dead-time sizing & desat short-circuit protection',
      'HV architecture (48V–800V): pre-charge resistor sizing, main contactors, HVIL interlock & isolation monitoring',
      'AFE cell monitoring (BQ769x / LTC681x / ADBMS), passive vs active balancing & NTC redundancy',
    ],
    firmwareSoftware: [
      'EKF/UKF SOC, SOH & SOP (State of Power) estimation under dynamic UDDS/IDC drive cycles',
      'FOC current control, MTPA (Maximum Torque Per Ampere), regenerative braking & stall/overspeed trips',
      'CAN / CAN-FD, ISO-TP, UDS diagnostics (ISO 14229), J1939 & DBC signal scaling/checksums',
      'Fault state machines: OVP/UVP/OCP/OTP/open-wire, limp-home derating & nonvolatile fault freeze-frame',
    ],
    toolsStandards: [
      'KiCad / Altium, LTspice / PLECS / Simulink Simscape, CANalyzer / python-can',
      'ISO 26262 (ASIL concepts), AIS-156 / UN 38.3 battery safety, CISPR 25 automotive EMI',
      'Differential HV probes, Rogowski/current clamps, electronic load & IR thermal camera',
    ],
    interviewTraps: [
      'How do you calculate the exact pre-charge resistor & duration so DC-link capacitors don’t weld your contactor or trip faults?',
      'Walk through parasitic inductance causing false shoot-through turn-on via the Miller capacitance (C_gd · dV/dt).',
      'Why does pure Coulomb counting diverge on LFP cells even with a 0.1% shunt accuracy?',
    ],
  },
  semiconductors: {
    domain: 'Semiconductors, VLSI & Silicon IP',
    tagline: 'Computer architecture, clock-domain discipline, verification coverage, and PPA closure.',
    mathPhysics: [
      'Boolean algebra, Karnaugh/Quine minimization, FSM encoding, critical-path delay & Elmore RC delay',
      'CMOS physics: MOSFET regions, dynamic (αCV²f) vs static leakage power, setup/hold timing equations',
      'Clocking & metastability: MTBF formula, clock skew, jitter, OCV/derate & multi-cycle paths',
      'Transmission lines & SI: characteristic impedance, reflections, crosstalk & IR drop (V = IR + L·di/dt)',
    ],
    hardwareSystems: [
      'CPU microarchitecture: pipelining, RAW/WAW/WAR hazards, branch prediction, caches & coherency',
      'Bus protocols: AXI4 / AXI4-Lite / APB / AHB handshakes (valid/ready rules, burst/outstanding txns)',
      'DFT basics: scan chains, ATPG, MBIST, JTAG & silicon bring-up debug',
      'Physical design flow: floorplan, PDN straps, CTS skew balancing, routing congestion & DRC/LVS',
    ],
    firmwareSoftware: [
      'Synthesizable SystemVerilog / Verilog (blocking vs non-blocking rules, latch avoidance, CDC sync)',
      'Verification: UVM architecture (driver/monitor/scoreboard/sequences), SVA assertions & functional coverage',
      'Formal equivalence & property checking (bounded model checking, induction, formal deadlock proofs)',
      'C/Assembly bare-metal bring-up, linker scripts, Spike/QEMU co-simulation & driver MMIO access',
    ],
    toolsStandards: [
      'Verilator, Icarus, cocotb, UVM (Questa/VCS/Xcelium), SymbiYosys formal, Yosys/OpenLane/Sky130',
      'Vivado / Design Compiler / PrimeTime / OpenSTA, KLayout, Netgen & Magic DRC/LVS',
      'RISC-V ISA specs, AMBA AXI4 spec, PCIe / DDR / SerDes fundamentals',
    ],
    interviewTraps: [
      'Write a glitch-free 2-FF CDC synchronizer and explain why it fails for multi-bit counters unless Gray-coded (or async FIFO).',
      'Your design has a hold violation after CTS — can slowing down the clock fix it? Prove why using the setup/hold equations.',
      'Explain why an AXI4 master must NEVER wait for AWREADY/WREADY before asserting AWVALID/WVALID.',
    ],
  },
  ai: {
    domain: 'AI Systems, Edge Compute & CUDA',
    tagline: 'Hardware-aware math, quantization fidelity, GPU memory hierarchy, and reproducible benchmarking.',
    mathPhysics: [
      'Linear algebra & matrix calculus: SVD, eigenvalues, Jacobians, backprop gradients & numerical stability (BF16/FP16)',
      'Probability & stats: MLE/MAP, cross-entropy, KL divergence, calibration (ECE/Brier) & variance reduction',
      'Information theory & quantization: affine vs symmetric PTQ/QAT, clipping error, SQNR & perplexity drift',
      'Roofline performance model: arithmetic intensity (FLOPs/byte), memory-bound vs compute-bound kernels',
    ],
    hardwareSystems: [
      'GPU memory hierarchy: HBM/GDDR bandwidth, L2/shared memory bank conflicts, warp scheduling & Tensor Cores',
      'Edge NPU/SoC constraints: SRAM limits, DMA tiling, thermal throttling & INT8/INT4 MAC utilization',
      'Distributed interconnects: PCIe Gen4/5, NVLink, NCCL collective ops (AllReduce/AllGather) & KV-cache sizing',
    ],
    firmwareSoftware: [
      'C++ / Python + PyTorch internals (autograd, custom ops), CUDA/Triton kernel fusion & coalesced memory loads',
      'Inference engines: ONNX Runtime, TensorRT, OpenVINO, vLLM PagedAttention & continuous batching',
      'Low-latency pipelines: zero-copy shared memory, bounded queues, lock-free ring buffers & profiling',
      'Evaluation discipline: leakage-free splits, deterministic seeds, latency p50/p95/p99 & ablation tables',
    ],
    toolsStandards: [
      'Nsight Systems/Compute, PyTorch Profiler, Triton, CUDA Toolkit, TensorRT trtexec',
      'Kubernetes (k3s/Helm), Prometheus/Grafana, k6/Locust load sweeps & Docker reproducible builds',
      'ONNX graph surgery, MLflow/W&B experiment tracking & unit-economics (₹ / $ per 1M tokens)',
    ],
    interviewTraps: [
      'Calculate the exact KV-cache memory in GB for a 7B model (GQA vs MHA) at 32k context and batch size 16 in FP16.',
      'Explain why naive matrix multiplication in CUDA is 10× slower than shared-memory tiled GEMM using the roofline model.',
      'Your INT8 quantized detector drops 6% mAP on small solder defects — diagnose activation outliers & fix without full retraining.',
    ],
  },
  biotech: {
    domain: 'BioTech, MedTech & Diagnostics',
    tagline: 'Low-noise biosignal acquisition, clinical-grade statistical rigor, and regulatory traceability.',
    mathPhysics: [
      'Bioelectricity & analog front-ends: skin-electrode impedance, CMRR, 50/60 Hz mains hum, thermal/flicker noise',
      'DSP for physiology: baseline wander removal, zero-phase vs causal IIR/FIR, Pan-Tompkins, HRV & FFT power bands',
      'Biostatistics & ML validation: sensitivity, specificity, PPV/NPV under low prevalence, ROC/PR & patient-level splits',
      'Microfluidics & thermal kinetics: Reynolds/capillary numbers, laminar flow, PCR thermal cycling & Arrhenius kinetics',
    ],
    hardwareSystems: [
      'Medical electrical safety (patient isolation, leakage current < 10 µA BF/CF, defibrillation protection)',
      'Low-noise AFEs (ADS1292R/AD8232/MAX30102), driven-right-leg (DRL) circuit, shielding & lead-off detection',
      'Optical/thermal sensing: Beer-Lambert law, photodiode TIA stability, SNR & dark-current compensation',
      'Biocompatible materials, sterilization tolerances & disposable vs reusable cartridge mechanics',
    ],
    firmwareSoftware: [
      'Deterministic sampling DMA pipelines, CMSIS-DSP filtering, BLE GATT streaming with CRC/packet loss recovery',
      'Leakage-free clinical ML pipelines (PyTorch/MONAI), temperature calibration & Grad-CAM explainability',
      'Auditability: versioned datasets, model cards, failure-mode tracking & human-in-the-loop review flags',
    ],
    toolsStandards: [
      'PhysioNet (MIT-BIH/PTB-XL), SciPy/CMSIS-DSP, MONAI, scikit-learn calibration & FastAPI',
      'IEC 60601-1 (safety), ISO 13485 (QMS), ISO 14971 (risk mgmt), IEC 62304 (software lifecycle) & CDSCO rules',
      'Oscilloscope, patient simulator/function generator, impedance analyzer & thermal camera',
    ],
    interviewTraps: [
      'Why does a 98%-accurate cancer classifier fail clinically if disease prevalence is 0.5%? Compute the PPV.',
      'Explain why high CMRR (>100 dB) matters in an ECG front-end and how electrode impedance mismatch destroys it.',
      'How do you guarantee zero data leakage between train and test sets for longitudinal medical imaging or ECG data?',
    ],
  },
  materials: {
    domain: 'Advanced Materials, Composites & Mfg',
    tagline: 'Continuum mechanics, experimental correlation, precision motion, and GD&T manufacturing rigor.',
    mathPhysics: [
      'Strength of materials: stress/strain tensors, von Mises vs Tsai-Wu (anisotropic composites), fatigue (S-N curves)',
      'Heat transfer & curing kinetics: Fourier conduction, convection, cure exotherm, residual stress & warpage',
      'Vibrations & dynamics: natural frequencies, modal shapes, damping ratio & resonance avoidance',
      'Precision motion physics: kinematics, backlash, thermal expansion (ΔL = αLΔT) & trapezoidal/S-curve jerk limits',
    ],
    hardwareSystems: [
      'Composite layup (CFRP/GFRP), vacuum bagging, autoclave/OOA curing, metal/polymer AM process defects',
      'Multi-axis CNC/3D-printer mechanics: linear rails, ballscrews, stepper/servo closed-loop & load-cell feedback',
      'NDT sensors: ultrasonic A/B/C-scan, eddy current, thermography & strain-gauge Wheatstone bridges',
      'DFM/DFA tooling, tolerance stack-up analysis (RSS vs worst-case) & surface finish specs',
    ],
    firmwareSoftware: [
      'Finite Element Analysis (FEA) meshing, boundary conditions, contact nonlinearity & mesh-convergence verification',
      'Real-time G-code parsers, Bresenham/DDA multi-axis interpolation, look-ahead planners & anti-windup PID',
      'Python data pipelines correlating simulation curves with physical load-cell / LVDT / thermocouple tests',
    ],
    toolsStandards: [
      'SolidWorks/Fusion/FreeCAD, ANSYS/CalculiX/Abaqus, ASME Y14.5 GD&T, Python SciPy',
      'ASTM D3039 / D638 tensile testing, STM32/TMC drivers, dial indicator & ultrasonic flaw detector',
      'AS9100 aerospace manufacturing quality mindset & material traceability lot records',
    ],
    interviewTraps: [
      'Your FEA stress looks 3× lower at a sharp internal corner than theory — explain mesh singularity vs convergence.',
      'Why do isotropic metals fail by von Mises while carbon-fiber laminates require ply-by-ply Tsai-Wu/Hashin criteria?',
      'Compute the positional error of a 500 mm aluminum gantry when shop temperature swings by 15 °C.',
    ],
  },
  iiot: {
    domain: 'Sensors, IIoT & Predictive Maintenance',
    tagline: 'Harsh-environment signal integrity, industrial buses, ultra-low-power budgets & offline resilience.',
    mathPhysics: [
      'Analog conditioning: instrumentation amps, RC anti-aliasing filters, ADC ENOB, quantization noise & SNR',
      'Signal processing: FFT windowing (Hann/Flattop), spectral leakage, envelope demodulation (bearing faults), RMS/kurtosis',
      'Power budgeting: charge integration (active + TX + sleep), leakage currents, regulator quiescent current (Iq) & self-discharge',
      'RF propagation in steel plants: multipath fading, antenna detuning, LoRa spreading factor vs airtime',
    ],
    hardwareSystems: [
      'Industrial bus robustness: isolated RS485 (ISO3082), 120Ω termination, TVS surge/EFT protection & 4–20 mA loops',
      'High-ODR accelerometers (ADXL355/ISM330), PT100/RTD 4-wire Kelvin sensing, ultrasonic transducers',
      'Battery/energy-harvesting power stages: buck/boost efficiency at 10 µA loads & supercap peak-TX buffering',
      'IP67/IP68 enclosure design, potting, thermal shock & ATEX/intrinsic-safety zone awareness',
    ],
    firmwareSoftware: [
      'Non-blocking Modbus RTU / OPC-UA / MQTT-TLS, CRC-16, exponential backoff & flash ring-buffer store-and-forward',
      'Deterministic DMA sensor acquisition + fixed-point CMSIS-DSP FFT + TFLite Micro edge anomaly inference',
      'Real-time industrial fieldbuses: CANopen, PROFINET, EtherCAT / IEEE 802.1 TSN clock synchronization',
      'Signed dual-bank OTA updates, fleet heartbeats, alert hysteresis/debouncing & remote diagnostics',
    ],
    toolsStandards: [
      'STM32L4/U5, nRF52840, ESP32-S3, KiCad, Logic Analyzer, Nordic PPK2 current profiler',
      'InfluxDB/TimescaleDB, Grafana, EMQX/Mosquitto, Wireshark & Modbus pollers',
      'IEC 61000-4-2/4/5 (ESD/EFT/Surge), IEC 62443 OT cybersecurity & ISO 10816 vibration severity',
    ],
    interviewTraps: [
      'A factory RS485 line works on your desk at 1 m but returns CRC errors at 150 m near a VFD motor — debug step-by-step.',
      'Prove your sensor node lasts 3 years on a 2400 mAh Li-SOCl2 cell including cold-temp derating and hourly radio TX.',
      'Why does computing FFT on a bearing vibration without an anti-aliasing filter create fake fault peaks?',
    ],
  },
  cleantech: {
    domain: 'CleanTech, Grid & Thermal Systems',
    tagline: 'Thermodynamics, high-efficiency energy conversion, validated digital twins & ₹/kWh economics.',
    mathPhysics: [
      'Thermodynamics: 1st/2nd laws, Carnot/COP limits, latent vs sensible heat, psychrometrics & phase-change enthalpy',
      'Heat transfer: Fourier/Newton/Stefan-Boltzmann, LMTD, Nusselt/Reynolds correlations & lumped-capacitance (Bi < 0.1)',
      'Power conversion: buck/boost/bidirectional topology duty-cycles, inductor core saturation & MPPT dP/dV = 0',
      'Electrochemistry & techno-economics: Nernst/Faraday efficiency (H₂/electrolyzers), LCOE, CAPEX/OPEX & payback',
    ],
    hardwareSystems: [
      'Synchronous power stages (SiC/GaN/MOSFET), INA226/Hall current sensors, thermal interface materials & heat sinks',
      'Cold-chain & PCM thermal boxes, multi-probe PT100/DS18B20 calibration, humidity/CO₂/DO sensors',
      'Grid-tie protection: anti-islanding, PLL phase locking, surge arrestors, DC/AC isolation & relays',
    ],
    firmwareSoftware: [
      'MPPT algorithms (P&O / Incremental Conductance), CV/CC/float charge FSMs & ripple rejection',
      '1D/2D ODE/PDE thermal & fluid digital-twin solvers in Python/SciPy fitted against logged field runs',
      'Grid-forming / inverter control (dq-frame PLL, droop control, virtual inertia) & SCADA/Modbus telemetry',
    ],
    toolsStandards: [
      'Python SciPy/OpenModelica, LTspice/PLECS, CFD basics (OpenFOAM), Grafana & EnergyPlus',
      'IEEE 1547 (grid interconnection), IEC 62109 (inverter safety), ASHRAE thermal guidelines',
      'Power analyzer, pyranometer, thermocouple logger & IR camera',
    ],
    interviewTraps: [
      'A 1D lumped-capacitance thermal model fails on a thick PU box — compute the Biot number and explain what breaks.',
      'Your P&O MPPT oscillates heavily under rapid cloud transients — how does Incremental Conductance solve it?',
      'Show the back-of-envelope energy + ₹/kg unit economics separating a lab water-from-air or electrolyzer demo from viability.',
    ],
  },
};
