import foods from '../reference/foods.json' with {type:'json'};
import {createScanHandler} from './scan.mjs';

export default {fetch:createScanHandler({foods})};
