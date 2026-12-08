import { common } from './common';
import { status } from './status';
import { nav } from './nav';
import { publicTexts } from './public';
import { auth } from './auth';
import { alerts } from './alerts';
import { booking } from './booking';
import { feedback } from './feedback';
import { pages } from './pages';

const dict: Record<string, string> = {
  ...common,
  ...status,
  ...nav,
  ...publicTexts,
  ...auth,
  ...alerts,
  ...booking,
  ...feedback,
  ...pages,
};

export default dict;
