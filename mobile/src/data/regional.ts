// How a pooja is done differently across regions — shown on Pooja Detail
// so users see "their" way first and understand other families' practice.
// Summaries are drawn from regional reporting on Ganesh Chaturthi customs
// and must be reviewed by priests from each tradition before release.
import type { Localized } from '@/lib/i18n';

export type RegionalNote = {
  tradition: string;
  naivedyam: Localized;
  highlight: Localized;
};

export const REGIONAL_NOTES: Record<string, RegionalNote[]> = {
  'ganesh-pooja': [
    {
      tradition: 'telugu',
      naivedyam: { en: 'Undrallu, kudumulu, panakam, vadapappu', te: 'ఉండ్రాళ్ళు, కుడుములు, పానకం, వడపప్పు' },
      highlight: {
        en: 'Clay idol with 21-leaf patri puja; family hears the Vinayaka vratha katha and puts akshatalu on the head. Moon is not seen that night.',
        te: 'మట్టి విగ్రహం, 21 పత్రాల పత్రి పూజ; కుటుంబం వ్రత కథ విని అక్షతలు శిరస్సుపై వేసుకుంటారు. ఆ రాత్రి చంద్రుని చూడరు.',
      },
    },
    {
      tradition: 'tamil',
      naivedyam: { en: 'Kozhukattai (modakam), sundal, appam', te: 'కొళుకట్టై, సుండల్, అప్పం' },
      highlight: {
        en: 'Small clay Pillaiyar at home with an umbrella (kudai); kolam at the entrance; simple archana with 108 names.',
        te: 'ఇంట్లో గొడుగుతో చిన్న మట్టి పిళ్ళైయార్; ద్వారం వద్ద ముగ్గు; 108 నామాలతో అర్చన.',
      },
    },
    {
      tradition: 'kannada',
      naivedyam: { en: 'Kadubu, modaka, chakkuli', te: 'కడుబు, మోదకం, చక్కులి' },
      highlight: {
        en: 'Gowri Habba is observed the day before; Gowri and Ganesha are worshipped together.',
        te: 'ముందు రోజు గౌరీ హబ్బ జరుపుకుంటారు; గౌరీ-గణేశులను కలిసి పూజిస్తారు.',
      },
    },
    {
      tradition: 'maharashtrian',
      naivedyam: { en: '21 ukadiche modak', te: '21 ఉకడీచే మోదకాలు' },
      highlight: {
        en: 'Prana-pratishtha of the murti, aarti “Sukhakarta Dukhaharta”, visarjan after 1½, 5, 7 or 10 days; large community pandals.',
        te: 'మూర్తికి ప్రాణప్రతిష్ఠ, “సుఖకర్తా దుఃఖహర్తా” హారతి, 1½, 5, 7 లేదా 10 రోజుల తర్వాత నిమజ్జనం; పెద్ద సామూహిక మండపాలు.',
      },
    },
    {
      tradition: 'north_indian',
      naivedyam: { en: 'Besan or motichoor laddoo, modak', te: 'శనగపిండి/మోతీచూర్ లడ్డూ, మోదకం' },
      highlight: {
        en: 'Mostly a quieter home puja with durva and red flowers; aarti “Jai Ganesh Deva”.',
        te: 'ఎక్కువగా గృహ పూజ, దూర్వ మరియు ఎర్రని పూలతో; “జయ గణేశ దేవా” హారతి.',
      },
    },
    {
      tradition: 'bengali',
      naivedyam: { en: 'Sandesh and seasonal sweets', te: 'సందేశ్ మరియు కాలానుగుణ మిఠాయిలు' },
      highlight: {
        en: 'Smaller observance; Ganesha is often worshipped with Lakshmi, with durba grass, red flowers and a mangal ghot before the idol.',
        te: 'చిన్న స్థాయిలో; గణేశుడిని తరచుగా లక్ష్మీదేవితో కలిసి దూర్వ, ఎర్రని పూలు, మంగళ ఘటంతో పూజిస్తారు.',
      },
    },
  ],
};
