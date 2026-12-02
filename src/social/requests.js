import { Willingness } from './influence.js';

export const SocialRequest = Object.freeze({
  NEWS: 'news',
  DISCOUNT: 'discount',
  MEDIATION: 'mediation',
  INTRIGUE: 'intrigue',
});

export const REQUESTS = Object.freeze({
  [SocialRequest.NEWS]: Object.freeze({ id: SocialRequest.NEWS, willingness: Willingness.WILLING }),
  [SocialRequest.DISCOUNT]: Object.freeze({ id: SocialRequest.DISCOUNT, willingness: Willingness.HESITANT }),
  [SocialRequest.MEDIATION]: Object.freeze({ id: SocialRequest.MEDIATION, willingness: Willingness.HESITANT }),
  [SocialRequest.INTRIGUE]: Object.freeze({ id: SocialRequest.INTRIGUE, willingness: Willingness.HESITANT }),
});

export const INSIGHT_REQUEST = 'insight';
