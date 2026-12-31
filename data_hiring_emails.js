/* ==========================================================================
   Verified Public Hiring & Official Contact Emails + ATS Career Boards
   Extracted directly from each startup's own official website (Dec 2026).
   Zero guessed/fabricated emails — portal-only startups stay blank.
   ========================================================================== */
(function () {
  const VERIFIED_EMAILS = {
  "simpleenergy": {
    "email": "care@simpleenergy.in",
    "kind": "Official",
    "source": "https://simpleenergy.in"
  },
  "grinntech": {
    "email": "career@grinntech.com",
    "kind": "Careers / HR",
    "source": "https://www.grinntech.com"
  },
  "hathor": {
    "email": "info@hathor.space",
    "kind": "Official Contact",
    "source": "https://www.hathor.space/"
  },
  "unibose": {
    "email": "contact@unibose.com",
    "kind": "Official Contact",
    "source": "https://www.unibose.com"
  },
  "torus": {
    "email": "info@torusrobotics.com",
    "kind": "Official Contact",
    "source": "https://www.torusrobotics.com/contact"
  },
  "dreamaero": {
    "email": "info@dreamaerospace.in",
    "kind": "Official Contact",
    "source": "https://www.dreamaerospace.in"
  },
  "ceratattva": {
    "email": "info@ceratattva.com",
    "kind": "Official Contact",
    "source": "http://ceratattva.com/"
  },
  "neomotion": {
    "email": "info@neomotion.co.in",
    "kind": "Official Contact",
    "source": "https://www.neomotion.in"
  },
  "aero360": {
    "email": "marketing@aero360.co.in",
    "kind": "Official",
    "source": "https://aero360.co.in/careers/"
  },
  "vayujal": {
    "email": "info@vayujal.in",
    "kind": "Official Contact",
    "source": "https://vayujal.com/careers/"
  },
  "othisis": {
    "email": "info@othisissystems.com",
    "kind": "Official Contact",
    "source": "https://www.othisissystems.com"
  },
  "spaceman": {
    "email": "teamspacemancraft@spacemancraft.in",
    "kind": "Official",
    "source": "https://spacemancraft.in/contact?topic=Other"
  },
  "tactovision": {
    "email": "info@tactovision.com",
    "kind": "Official Contact",
    "source": "https://tactovision.com"
  },
  "ka_exponent": {
    "email": "hr@exponent.energy",
    "kind": "Careers / HR",
    "source": "https://www.exponent.energy/careers"
  },
  "ka_qnulabs": {
    "email": "careers@qnulabs.com",
    "kind": "Careers / HR",
    "source": "https://www.qnulabs.com/careers"
  },
  "ka_satsure": {
    "email": "info@satsure.co",
    "kind": "Official Contact",
    "source": "https://www.satsure.co/careers/"
  },
  "ka_cynlr": {
    "email": "talent@cynlr.com",
    "kind": "Careers / HR",
    "source": "https://www.cynlr.com/careers"
  },
  "ka_generalaero": {
    "email": "info@generalaeronautics.com",
    "kind": "Official Contact",
    "source": "https://generalaeronautics.com/"
  },
  "ka_bugworks": {
    "email": "info@bugworksresearch.com",
    "kind": "Official Contact",
    "source": "https://bugworksresearch.com/contact-us/"
  },
  "ka_signalchip": {
    "email": "contact@signalchip.com",
    "kind": "Official Contact",
    "source": "https://www.signalchip.com"
  },
  "ts_zen": {
    "email": "info@zentechnologies.com",
    "kind": "Official Contact",
    "source": "https://www.zentechnologies.com"
  },
  "ts_moschip": {
    "email": "careers@moschip.com",
    "kind": "Careers / HR",
    "source": "https://moschip.com/careers/"
  },
  "ts_hbl": {
    "email": "contact@hbl.in",
    "kind": "Official Contact",
    "source": "https://www.hbl.in"
  },
  "ts_marut": {
    "email": "enquiries@marutdrones.com",
    "kind": "Official",
    "source": "https://marutdrones.com"
  },
  "ts_quantumenergy": {
    "email": "hr@quantumenergy.in",
    "kind": "Careers / HR",
    "source": "https://quantumenergy.in"
  },
  "ts_grene": {
    "email": "communication@grenerobotics.com",
    "kind": "Official",
    "source": "https://grenerobotics.com/contact-us/"
  },
  "ts_eonspace": {
    "email": "info@eonspacelabs.com",
    "kind": "Official Contact",
    "source": "https://www.eonspacelabs.com/contact"
  },
  "kl_accubits": {
    "email": "hello@ainvent.org",
    "kind": "Official Contact",
    "source": "https://ainvent.org"
  },
  "kl_navalt": {
    "email": "hr@navalt.in",
    "kind": "Careers / HR",
    "source": "https://navaltboats.com"
  },
  "kl_asimov": {
    "email": "careers@asimovrobotics.com",
    "kind": "Careers / HR",
    "source": "https://www.asimovrobotics.com/careers"
  },
  "kl_tranzmeo": {
    "email": "info@tranzmeo.com",
    "kind": "Official Contact",
    "source": "https://www.tranzmeo.com"
  },
  "kl_fuselage": {
    "email": "info@fuselage.co.in",
    "kind": "Official Contact",
    "source": "https://fuselage.co.in"
  },
  "kl_astrek": {
    "email": "info@astrekinnovations.com",
    "kind": "Official Contact",
    "source": "https://www.astrekinnovations.com"
  },
  "kl_bagmo": {
    "email": "hr@bagmo.in",
    "kind": "Careers / HR",
    "source": "https://www.bagmo.in/careers"
  },
  "kl_intercosmos": {
    "email": "build@intercosmos.co",
    "kind": "Official",
    "source": "https://intercosmos.co"
  },
  "ap_greenjams": {
    "email": "hello@greenjams.org",
    "kind": "Official Contact",
    "source": "https://www.greenjams.org/careers"
  },
  "tn2_daloft": {
    "email": "business@daloftaerospace.in",
    "kind": "Official",
    "source": "https://www.daloftaerospace.in"
  },
  "tn2_dextroware": {
    "email": "hola@dextrowaredevices.com",
    "kind": "Official",
    "source": "https://dextrowaredevices.com/"
  },
  "ka2_tonbo": {
    "email": "career@tonboimaging.com",
    "kind": "Careers / HR",
    "source": "https://tonboimaging.com/defense/careers/"
  },
  "ka2_c2i": {
    "email": "info@c2isemi.com",
    "kind": "Official Contact",
    "source": "https://c2isemi.com"
  },
  "ka2_fluxauto": {
    "email": "contact@fluxauto.ai",
    "kind": "Official Contact",
    "source": "https://www.fluxauto.ai"
  },
  "ka2_mowito": {
    "email": "careers@mowito.in",
    "kind": "Careers / HR",
    "source": "https://www.mowito.ai/"
  },
  "ka2_physicsmotors": {
    "email": "sales@physicsmotors.com",
    "kind": "Official",
    "source": "https://physicsmotors.com"
  },
  "ts2_xdlinx": {
    "email": "vijay@xdlinx.space",
    "kind": "Official",
    "source": "https://xdlinx.space"
  },
  "ts2_ananth": {
    "email": "jobs@ananthtech.com",
    "kind": "Careers / HR",
    "source": "https://www.ananthtech.com/careers/"
  },
  "ts2_gravton": {
    "email": "connect@gravtonmotors.com",
    "kind": "Official Contact",
    "source": "https://www.gravton.com/"
  },
  "ka3_ethereal": {
    "email": "hr@etherealmachines.com",
    "kind": "Careers / HR",
    "source": "https://etherealmachines.com/careers"
  },
  "ka3_coreel": {
    "email": "connect@coreel.com",
    "kind": "Official Contact",
    "source": "https://coreel.com/careers/"
  },
  "ka3_aura": {
    "email": "sales@aurasemi.com",
    "kind": "Official",
    "source": "https://www.aurasemi.com"
  },
  "ka3_tessolve": {
    "email": "inquiry@tessolve.com",
    "kind": "Official",
    "source": "https://www.tessolve.com/contact-us/#contact-us"
  },
  "ka3_calligo": {
    "email": "marketing@calligotech.com",
    "kind": "Official",
    "source": "https://calligotech.com/"
  },
  "ka3_uravu": {
    "email": "swapnil@uravulabs.com",
    "kind": "Official",
    "source": "https://www.uravulabs.com"
  },
  "ka3_pranos": {
    "email": "info@pranosfusion.energy",
    "kind": "Official Contact",
    "source": "https://www.pranosfusion.energy"
  },
  "ts3_etrio": {
    "email": "hello@etrio.in",
    "kind": "Official Contact",
    "source": "https://etrio.in"
  },
  "sm_chara": {
    "email": "askus@chara.co.in",
    "kind": "Official",
    "source": "https://chara.co.in"
  },
  "sm_craftifai": {
    "email": "hello@craftifai.com",
    "kind": "Official Contact",
    "source": "https://www.craftifai.com"
  },
  "sm_chromopic": {
    "email": "info@chromopic.com",
    "kind": "Official Contact",
    "source": "https://www.chromopic.com"
  },
  "sm_inkers": {
    "email": "trupthi@inkers.ai",
    "kind": "Official",
    "source": "https://inkers.ai/contact"
  },
  "sm_sudarshana": {
    "email": "echo@sudarshana.ai",
    "kind": "Official",
    "source": "https://sudarshana.ai"
  },
  "sm_cosmoserve": {
    "email": "contact@cosmoserve.space",
    "kind": "Official Contact",
    "source": "https://cosmoserve.space"
  },
  "tn4_vyoma": {
    "email": "info@vyomasystems.com",
    "kind": "Official Contact",
    "source": "https://vyomasystems.com"
  },
  "tn4_shakra": {
    "email": "info@shakrainnovations.co.in",
    "kind": "Official Contact",
    "source": "https://shakrainnovations.co.in"
  },
  "tn4_polymatech": {
    "email": "sales@polymatechworld.com",
    "kind": "Official",
    "source": "https://polymatechworld.com/"
  },
  "tn4_inbound": {
    "email": "business@inboundaerospace.com",
    "kind": "Official",
    "source": "https://inboundaerospace.com"
  },
  "tn4_carbelim": {
    "email": "mail@carbelim.io",
    "kind": "Official Contact",
    "source": "https://carbelim.io/contact/"
  },
  "tn4_fibsol": {
    "email": "marketing@fibsol.com",
    "kind": "Official",
    "source": "https://fibsol.com/contact-us/"
  },
  "tn4_yalimobility": {
    "email": "sakthivel@yalimobility.com",
    "kind": "Official",
    "source": "https://yalimobility.com"
  },
  "tn4_sekkei": {
    "email": "contact@sekkeibio.com",
    "kind": "Official Contact",
    "source": "https://sekkeibio.com"
  },
  "tn4_medisimvr": {
    "email": "contact@medisimvr.com",
    "kind": "Official Contact",
    "source": "https://medisimvr.com/contact-us"
  },
  "tn4_kornerstone": {
    "email": "info@kornerstonedevices.com",
    "kind": "Official Contact",
    "source": "https://www.kornerstonedevices.com"
  },
  "tn4_skyx": {
    "email": "info@skyx.co.in",
    "kind": "Official Contact",
    "source": "https://skyx.co.in"
  },
  "ka4_etherealx": {
    "email": "hello@etherealx.space",
    "kind": "Official Contact",
    "source": "https://guild.world/"
  },
  "ka4_pandorum": {
    "email": "careers@pandorumtechnologies.in",
    "kind": "Careers / HR",
    "source": "https://pandorum.com/careers/"
  },
  "ka4_immuneel": {
    "email": "careers@immuneel.com",
    "kind": "Careers / HR",
    "source": "https://immuneel.com/contact-us/"
  },
  "ka4_crisprbits": {
    "email": "info@crisprbits.com",
    "kind": "Official Contact",
    "source": "https://crisprbits.com"
  },
  "ka4_theranautilus": {
    "email": "careers@theranautilus.com",
    "kind": "Careers / HR",
    "source": "https://theranautilus.com/career/"
  },
  "ka4_sigtuple": {
    "email": "info@sigtuple.com",
    "kind": "Official Contact",
    "source": "https://sigtuple.com/contact/"
  },
  "ka4_forushealth": {
    "email": "careers@forushealth.com",
    "kind": "Careers / HR",
    "source": "https://forushealth.com/careers/"
  },
  "ka4_minuszero": {
    "email": "team@minuszero.ai",
    "kind": "Official",
    "source": "https://minuszero.ai/contact"
  },
  "ka4_niral": {
    "email": "info@niralnetworks.com",
    "kind": "Official Contact",
    "source": "https://niralnetworks.com"
  },
  "ka4_scimplify": {
    "email": "info@scimplify.com",
    "kind": "Official Contact",
    "source": "https://www.scimplify.com"
  },
  "ka4_ittiam": {
    "email": "talent@ittiam.com",
    "kind": "Careers / HR",
    "source": "https://www.ittiam.com/careers/"
  },
  "ka4_alphadesign": {
    "email": "careers@adtl.co.in",
    "kind": "Careers / HR",
    "source": "https://www.adtl.co.in/careers"
  },
  "ts4_silizium": {
    "email": "careers@siliziumcircuits.com",
    "kind": "Careers / HR",
    "source": "https://siliziumcircuits.com"
  },
  "ts4_ceremorphic": {
    "email": "careers@ceremorphic.com",
    "kind": "Careers / HR",
    "source": "https://ceremorphic.com/careers"
  },
  "ts4_thanos": {
    "email": "contact@thanos.in",
    "kind": "Official Contact",
    "source": "https://www.thanos.in"
  },
  "ts4_unistring": {
    "email": "info@unistring.com",
    "kind": "Official Contact",
    "source": "https://unistring.com"
  },
  "ts4_mtar": {
    "email": "hr@mtar.in",
    "kind": "Careers / HR",
    "source": "https://mtar.in/career/"
  },
  "ts4_olectra": {
    "email": "info@olectra.com",
    "kind": "Official Contact",
    "source": "https://www.olectra.com/contact"
  },
  "kl4_srishti": {
    "email": "info@srishtirobotics.com",
    "kind": "Official Contact",
    "source": "https://srishtirobotics.com"
  },
  "kl4_inntot": {
    "email": "info@inntot.com",
    "kind": "Official Contact",
    "source": "https://www.inntot.com"
  },
  "ap4_sankhya": {
    "email": "info@sankhya.com",
    "kind": "Official Contact",
    "source": "https://www.sankhya.com/contact.html"
  },
  "ap4_griva": {
    "email": "hello@grivahealth.com",
    "kind": "Official Contact",
    "source": "https://www.grivahealth.com"
  },
  "ap4_omnyk": {
    "email": "info@omnyk.com",
    "kind": "Official Contact",
    "source": "https://www.omnyk.com/contact"
  }
};

  const VERIFIED_CAREERS = {
  "datapatterns": "https://www.datapatternsindia.com/careers/careers.php",
  "agnikul": "https://agnikul.in/careers/",
  "bigbangboom": "https://www.bigbangboom.com/career",
  "detect": "https://detecttechnologies.com/careers",
  "eplane": "https://eplane.zohorecruit.in/jobs/Careers",
  "planys": "https://planystech.com/careers/",
  "mindgrove": "https://mindgrovetech.zohorecruit.in/jobs/Careers",
  "solinas": "https://solinas.keka.com/careers/",
  "xyma": "https://xyma.in/careers",
  "thinkmetal": "https://www.thinkmetal.in/careers",
  "orbitaid": "https://orbitaid.com/careers",
  "incore": "https://incoresemi.zohorecruit.com/jobs/Careers",
  "hathor": "https://www.hathor.space/careers",
  "goat_robotics": "https://goat-robotics.com/careers",
  "teralumen": "https://www.teralumensolutions.com/careers-teralumen-solutions/",
  "dreamaero": "https://dreamaerospace.zohorecruit.in/jobs/Careers",
  "aero360": "https://aero360.co.in/careers/",
  "vayujal": "https://vayujal.com/careers/",
  "ka_pixxel": "https://pixxel.darwinbox.in/ms/candidate/careers",
  "ka_ultraviolette": "https://www.ultraviolette.com/careers",
  "ka_digantara": "https://www.digantara.co.in/careers",
  "ka_exponent": "https://exponentenergy.keka.com/careers/",
  "ka_river": "https://www.rideriver.com/careers",
  "ka_qnulabs": "https://www.qnulabs.com/careers",
  "ka_satsure": "https://satsure.keka.com/careers/",
  "ka_atimotors": "https://atirobotics.keka.com/careers/",
  "ka_niramai": "https://niramai.com/careers",
  "ka_cynlr": "https://www.cynlr.com/careers",
  "ka_generalaero": "https://generalaeronautics.com/career-ga/",
  "ts_skyroot": "https://skyroot.zohorecruit.in/jobs/Careers",
  "ts_zen": "https://www.zentechnologies.com/careers",
  "ts_moschip": "https://moschip.com/careers/",
  "ts_dhruvaspace": "https://www.dhruvaspace.com/careers",
  "ts_quantumenergy": "https://quantumenergy.in/career/",
  "ts_perceptyne": "https://perceptyne.keka.com/careers/",
  "ts_azista": "https://azistabst.com/careers",
  "kl_netrasemi": "https://www.netrasemi.com/career",
  "kl_genrobotics": "https://www.genrobotics.com/careers",
  "kl_accubits": "https://ainvent.org/careers",
  "kl_eyerov": "https://eyerov.keka.com/careers/",
  "kl_asimov": "https://www.asimovrobotics.com/careers",
  "kl_roshai": "https://www.rosh.ai/careers#open-positions",
  "kl_bagmo": "https://www.bagmo.in/careers",
  "tn2_jidoka": "https://www.jidoka-tech.ai/careers",
  "tn2_vividobots": "https://vividobots.com",
  "tn2_refroid": "https://www.refroid.com/careers",
  "ka2_tonbo": "https://tonboimaging.com/main/careers/india/",
  "ka2_astrome": "https://astrome.co/career/",
  "ka2_bigendian": "https://bigendiansemi.com/career/",
  "ts2_apollomicro": "https://apollo-micro.com/careers.html",
  "ts2_xdlinx": "https://xdlinx.zohorecruit.com/jobs/Careers",
  "ts2_ananth": "https://www.ananthtech.com/careers",
  "ts2_soctronics": "https://soctronics.com/career/",
  "ts2_gravton": "https://gravton.com/careers/",
  "ka3_ethereal": "https://etherealmachines.com/careers",
  "ka3_niqo": "https://niqorobotics.zohorecruit.in/jobs/Careers",
  "ka3_coreel": "https://coreel.com/careers/",
  "ka3_calligo": "https://calligotech.com/careers/",
  "ka3_uravu": "https://uravulabs.keka.com/careers/",
  "ka3_pranos": "https://www.pranosfusion.energy/careers",
  "ts3_cyientsemi": "https://cyientsemi.com/careers",
  "ts3_etrio": "https://etrio.in/career-opportunities/",
  "sm_chara": "https://chara.co.in/careers",
  "sm_craftifai": "https://www.craftifai.com/careers",
  "tn4_inbound": "https://inboundaerospace.com/careers",
  "tn4_sekkei": "https://sekkeibio.com/careers/",
  "tn4_skyx": "https://skyx.co.in/career/",
  "ka4_eyestem": "https://eyestem.com/careers/",
  "ka4_pandorum": "https://pandorum.keka.com/careers/",
  "ka4_crisprbits": "https://crisprbits.com/careers/",
  "ka4_theranautilus": "https://theranautilus.com/career/",
  "ka4_remidio": "https://www.remidio.com/career",
  "ka4_forushealth": "https://forushealth.com/careers/",
  "ka4_scimplify": "https://scimplify.keka.com/careers/",
  "ka4_ittiam": "https://www.ittiam.com/careers/",
  "ts4_silizium": "https://siliziumcircuits.com/careers.html",
  "ts4_ceremorphic": "https://ceremorphic.com/careers",
  "ts4_unistring": "https://unistring.com/career/",
  "ts4_mtar": "https://mtar.in/career/",
  "kl4_sascan": "https://www.sascan.in/careers",
  "kl4_inntot": "https://www.inntot.com/careers/",
  "raptee": "https://raptee.keka.com/careers/",
  "ka4_etherealx": "https://etherealx.space",
  "ka4_alphadesign": "https://www.adtl.co.in/careers",
  "grinntech": "https://www.grinntech.com/career",
  "ka3_agrani": "https://jobs.agranilabs.com",
  "ka4_dozee": "https://www.dozeehealth.ai/careers",
  "ka4_niral": "https://careers.niralnetworks.com/",
  "ka_signalchip": "https://www.signalchip.com/job-openings/",
  "ka_stringbio": "https://www.stringbio.com/life-at-string.html#careers",
  "kl_astrek": "http://careers.astrekinnovations.com/",
  "sm_anthriq": "https://anthriq.com/careers",
  "tn3_terracarb": "https://terracarb.com/work-with-us/",
  "tn4_kornerstone": "https://www.kornerstonedevices.com/Careers.php",
  "tn4_taara": "https://taaralabs.com/careers.html",
  "ts_hbl": "https://www.hbl.in/Careers.html",
  "w4_ka_altm": "https://www.altm.bio/people",
  "w4_ka_fasal": "https://jobs.fasal.co/jobs/Careers",
  "w4_ka_gnani": "https://www.gnani.ai/careers",
  "w4_ka_kaynes": "https://www.kaynessemicon.com/careers/",
  "w4_ka_quanfluence": "https://quanfluence.com/careers/",
  "w4_ka_s3v": "https://s3vvascular.com/Careers.aspx",
  "w4_ka_smartdv": "https://www.smartdvtech.com/about-us-careers/",
  "w4_kl_acsia": "https://www.acsiatech.com/careers/",
  "w4_kl_brahmos": "https://www.brahmos.com/career-opening",
  "w4_kl_gadgeon": "https://www.gadgeon.com/joinus",
  "w4_kl_hll": "http://www.lifecarehll.com/careers",
  "w4_kl_sfotech": "https://sfotechnologies.net/about-us/careers/",
  "w4_tn_lmw": "https://lmwanubhav.darwinbox.in/ms/candidate/careers",
  "w4_tn_madstreetden": "https://www.madstreetden.com/careers",
  "w4_tn_teal": "https://www.titanteal.com/careers",
  "w4_ts_amararaja": "https://amararaja.com/people/",
  "w4_ts_aragen": "https://www.aragen.com/careers/working-at-aragen/",
  "w4_ts_bharatbiotech": "https://www.bharatbiotech.com/job_listing.html",
  "w4_ts_cyientdlm": "https://www.cyientdlm.com/careers/life-at-cyient-dlm/",
  "w4_ts_ineda": "https://inedasystems.com/job/",
  "w4_ts_premierenergies": "https://www.premierenergies.com/people-and-culture",
  "w4_ts_shantha": "https://shanthabiologics.com/careers/",
  "w4_ts_tasl": "https://www.tataadvancedsystems.com/careers",
  "w4_ts_xmachines": "https://www.xmachines.ai/careers",
  "w5_ap_dixon_tpt": "https://www.dixoninfo.com/job-openings",
  "w5_ka_emtantra": "https://www.emtantra.com/careers.html",
  "w5_ka_quantumclk": "https://quantumclk.tech/careers/",
  "w5_tn_elies": "https://eliesbiotech.co.in/careers",
  "w5_tn_tamizhtech": "https://www.tamizhtech.in/careers",
  "w5_tn_tataelectronics": "https://www.tataelectronics.com/careers",
  "w5_tn_tvsmotor": "https://www.tvsmotor.com/About-Us/Careers/Overview",
  "w7_ap_qbitforce": "https://qbitforcequantum.com/careers",
  "w7_ap_sytiqhubev": "https://www.sytiqhubev.com/career.php",
  "w8_ka_integra": "https://www.integrarobotics.in/careers"
};

  window.CONTACTS_MAP = window.CONTACTS_MAP || {};
  window.VERIFIED_EMAIL_MAP = window.VERIFIED_EMAIL_MAP || {};

  Object.entries(VERIFIED_EMAILS).forEach(([id, rec]) => {
    if (!rec || !rec.email) return;
    const checked = rec.lastChecked || "";
    const cur = window.CONTACTS_MAP[id] || { ceo: "", companyEmail: "", companyEmailKind: "", ceoEmail: "" };
    cur.companyEmail = rec.email;
    cur.companyEmailKind = rec.kind || "Official";
    if (checked && !cur.lastChecked) cur.lastChecked = checked;
    window.CONTACTS_MAP[id] = cur;
    const vm = { email: rec.email, kind: rec.kind || "Official" };
    if (rec.source) vm.source = rec.source;
    if (checked) vm.lastChecked = checked;
    window.VERIFIED_EMAIL_MAP[id] = vm;
  });

  if (Array.isArray(window.TN_INITIAL_STARTUPS)) {
    window.TN_INITIAL_STARTUPS.forEach((s) => {
      const em = VERIFIED_EMAILS[s.id];
      if (em && em.email) {
        s.applyEmail = em.email;
        s.applyEmailKind = em.kind || "Official";
        s.hiringVerified = true;
        if (em.lastChecked && !s.lastChecked) s.lastChecked = em.lastChecked;
      }
      const cu = VERIFIED_CAREERS[s.id];
      if (cu) {
        s.careers = cu;
        s.hiringVerified = true;
      }
    });
  }
})();
