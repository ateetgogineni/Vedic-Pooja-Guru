/**
* Production art (Google Flow, sliced by scripts/slice-art-sheet.py).
* Metro needs static require() paths, so every image is listed here.
* Use <Art name="deity-ganesha" /> or Art sources via `ART.deity.ganesha`-style lookup: ART[name].
*/
import type { ImageSourcePropType } from 'react-native';

export const ART = {
  // brand
  'app-logo': require('../../assets/art/brand/app-logo.png') as ImageSourcePropType,
  'app-icon-mark': require('../../assets/art/brand/app-icon-mark.png') as ImageSourcePropType,
  'logo-mark': require('../../assets/art/brand/logo-mark.png') as ImageSourcePropType,
  'onboard-1-guidance': require('../../assets/art/brand/onboard-1-guidance.png') as ImageSourcePropType,
  'onboard-2-quantity': require('../../assets/art/brand/onboard-2-quantity.png') as ImageSourcePropType,
  'onboard-3-voice': require('../../assets/art/brand/onboard-3-voice.png') as ImageSourcePropType,
  'splash-diya': require('../../assets/art/brand/splash-diya.png') as ImageSourcePropType,
  // deities
  'deity-durga': require('../../assets/art/deities/deity-durga.png') as ImageSourcePropType,
  'deity-ganesha': require('../../assets/art/deities/deity-ganesha.png') as ImageSourcePropType,
  'deity-hanuman': require('../../assets/art/deities/deity-hanuman.png') as ImageSourcePropType,
  'deity-krishna': require('../../assets/art/deities/deity-krishna.png') as ImageSourcePropType,
  'deity-lakshmi': require('../../assets/art/deities/deity-lakshmi.png') as ImageSourcePropType,
  'deity-narayana': require('../../assets/art/deities/deity-narayana.png') as ImageSourcePropType,
  'deity-rama': require('../../assets/art/deities/deity-rama.png') as ImageSourcePropType,
  'deity-sai': require('../../assets/art/deities/deity-sai.png') as ImageSourcePropType,
  'deity-saraswati': require('../../assets/art/deities/deity-saraswati.png') as ImageSourcePropType,
  'deity-shiva': require('../../assets/art/deities/deity-shiva.png') as ImageSourcePropType,
  'deity-subrahmanya': require('../../assets/art/deities/deity-subrahmanya.png') as ImageSourcePropType,
  'deity-venkateswara': require('../../assets/art/deities/deity-venkateswara.png') as ImageSourcePropType,
  // festivals
  'fest-dasara': require('../../assets/art/festivals/fest-dasara.png') as ImageSourcePropType,
  'fest-deepavali': require('../../assets/art/festivals/fest-deepavali.png') as ImageSourcePropType,
  'fest-karthika': require('../../assets/art/festivals/fest-karthika.png') as ImageSourcePropType,
  'fest-ramanavami': require('../../assets/art/festivals/fest-ramanavami.png') as ImageSourcePropType,
  'fest-sankranti': require('../../assets/art/festivals/fest-sankranti.png') as ImageSourcePropType,
  'fest-shivaratri': require('../../assets/art/festivals/fest-shivaratri.png') as ImageSourcePropType,
  'fest-ugadi': require('../../assets/art/festivals/fest-ugadi.png') as ImageSourcePropType,
  'fest-vinayaka': require('../../assets/art/festivals/fest-vinayaka.png') as ImageSourcePropType,
  // icons
  'ic-assistant': require('../../assets/art/icons/ic-assistant.png') as ImageSourcePropType,
  'ic-checklist': require('../../assets/art/icons/ic-checklist.png') as ImageSourcePropType,
  'ic-headcount': require('../../assets/art/icons/ic-headcount.png') as ImageSourcePropType,
  'ic-muhurat': require('../../assets/art/icons/ic-muhurat.png') as ImageSourcePropType,
  'ic-priest-call': require('../../assets/art/icons/ic-priest-call.png') as ImageSourcePropType,
  'ic-pujari-mode': require('../../assets/art/icons/ic-pujari-mode.png') as ImageSourcePropType,
  'ic-reader': require('../../assets/art/icons/ic-reader.png') as ImageSourcePropType,
  'tab-dhyana': require('../../assets/art/icons/tab-dhyana.png') as ImageSourcePropType,
  'tab-home': require('../../assets/art/icons/tab-home.png') as ImageSourcePropType,
  'tab-panchangam': require('../../assets/art/icons/tab-panchangam.png') as ImageSourcePropType,
  'tab-poojas': require('../../assets/art/icons/tab-poojas.png') as ImageSourcePropType,
  'tab-store': require('../../assets/art/icons/tab-store.png') as ImageSourcePropType,
  // items
  'item-akshata': require('../../assets/art/items/item-akshata.png') as ImageSourcePropType,
  'item-bananas': require('../../assets/art/items/item-bananas.png') as ImageSourcePropType,
  'item-bell-aarti': require('../../assets/art/items/item-bell-aarti.png') as ImageSourcePropType,
  'item-betel': require('../../assets/art/items/item-betel.png') as ImageSourcePropType,
  'item-camphor': require('../../assets/art/items/item-camphor.png') as ImageSourcePropType,
  'item-coconut': require('../../assets/art/items/item-coconut.png') as ImageSourcePropType,
  'item-diya-oil': require('../../assets/art/items/item-diya-oil.png') as ImageSourcePropType,
  'item-durva': require('../../assets/art/items/item-durva.png') as ImageSourcePropType,
  'item-hibiscus': require('../../assets/art/items/item-hibiscus.png') as ImageSourcePropType,
  'item-incense': require('../../assets/art/items/item-incense.png') as ImageSourcePropType,
  'item-kalasam': require('../../assets/art/items/item-kalasam.png') as ImageSourcePropType,
  'item-kumkum': require('../../assets/art/items/item-kumkum.png') as ImageSourcePropType,
  'item-marigold-garland': require('../../assets/art/items/item-marigold-garland.png') as ImageSourcePropType,
  'item-mat': require('../../assets/art/items/item-mat.png') as ImageSourcePropType,
  'item-modak': require('../../assets/art/items/item-modak.png') as ImageSourcePropType,
  'item-red-cloth': require('../../assets/art/items/item-red-cloth.png') as ImageSourcePropType,
  // panchangam
  'dh-bell': require('../../assets/art/panchangam/dh-bell.png') as ImageSourcePropType,
  'dh-lotus-player': require('../../assets/art/panchangam/dh-lotus-player.png') as ImageSourcePropType,
  'dh-mala': require('../../assets/art/panchangam/dh-mala.png') as ImageSourcePropType,
  'dh-om': require('../../assets/art/panchangam/dh-om.png') as ImageSourcePropType,
  'pg-moon': require('../../assets/art/panchangam/pg-moon.png') as ImageSourcePropType,
  'pg-nakshatra': require('../../assets/art/panchangam/pg-nakshatra.png') as ImageSourcePropType,
  'pg-rahu': require('../../assets/art/panchangam/pg-rahu.png') as ImageSourcePropType,
  'pg-sun': require('../../assets/art/panchangam/pg-sun.png') as ImageSourcePropType,
  // states
  'badge-streak-108': require('../../assets/art/states/badge-streak-108.png') as ImageSourcePropType,
  'badge-streak-30': require('../../assets/art/states/badge-streak-30.png') as ImageSourcePropType,
  'badge-streak-7': require('../../assets/art/states/badge-streak-7.png') as ImageSourcePropType,
  'empty-cart': require('../../assets/art/states/empty-cart.png') as ImageSourcePropType,
  'empty-offline': require('../../assets/art/states/empty-offline.png') as ImageSourcePropType,
  'empty-orders': require('../../assets/art/states/empty-orders.png') as ImageSourcePropType,
  'empty-search': require('../../assets/art/states/empty-search.png') as ImageSourcePropType,
  'success-order': require('../../assets/art/states/success-order.png') as ImageSourcePropType,
  // store
  'cat-cloth': require('../../assets/art/store/cat-cloth.png') as ImageSourcePropType,
  'cat-flowers': require('../../assets/art/store/cat-flowers.png') as ImageSourcePropType,
  'cat-idols': require('../../assets/art/store/cat-idols.png') as ImageSourcePropType,
  'cat-kits': require('../../assets/art/store/cat-kits.png') as ImageSourcePropType,
  'cat-lamps': require('../../assets/art/store/cat-lamps.png') as ImageSourcePropType,
  'cat-samagri': require('../../assets/art/store/cat-samagri.png') as ImageSourcePropType,
  'kit-satyanarayana': require('../../assets/art/store/kit-satyanarayana.png') as ImageSourcePropType,
  'kit-vinayaka-chavithi': require('../../assets/art/store/kit-vinayaka-chavithi.png') as ImageSourcePropType,
} as const;

export type ArtName = keyof typeof ART;
