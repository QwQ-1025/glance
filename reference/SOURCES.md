# Glance food references

The 43 records in `foods.json` describe individual tested foods. The data describe an edible portion as served. The rice weights are cooked weights. Each record links to the publication and identifies the source table entry.

## Attribution and reuse

40 records were adapted from Table 1 of Christiani Jeyakumar Henry, Rina Yu Chin Quek, Bhupinder Kaur, Sangeetha Shyam and Harvinder Kaur Gilcharan Singh (2021), *A glycaemic index compendium of non-western foods*, Nutrition & Diabetes 11, article 2. © The Author(s) 2021. Glance selected rows, edited food names, assigned identifiers and converted experimental portions to carbohydrate per 100 g. The table is available under Creative Commons Attribution 4.0 International. [Article and data table](https://pmc.ncbi.nlm.nih.gov/articles/PMC7791047/#Tab1) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Three cooked rice records come directly from Chee-Hee Se, Khun-Aik Chuah, Ankitta Mishra, Ratnam Wickneswari and Tilakavati Karupaiah (2016), *Evaluating Crossbred Red Rice Variants for Postprandial Glucometabolic Responses*, Nutrients 8, article 308. © 2016 by the authors. Glance selected the commercial varieties, used the cooked weights in Table 1 and GI means in Table 2, named the varieties and converted the portions. The original study gives jasmine rice a GI of 77. The compendium's corresponding entry of 78.7 appears in the primary study's insulin column. [Article and data tables](https://pmc.ncbi.nlm.nih.gov/articles/PMC4882720/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

## Additional tested preparations

- The white rice congee entry uses the measured cooked yield (290 g from a 50 g available-carbohydrate portion) and the capillary-plasma GI (98.4) for plain Kaohsiung 145 japonica rice porridge. The water-to-rice ratio affects carbohydrate per gram. A thinner porridge or a mixed congee may differ. [Yang, Chang and Lin, Table 1 and results](https://www.jstage.jst.go.jp/article/fstr/23/2/23_297/_html/-char/en)
- Foxtail millet porridge and cooked foxtail millet use separate test portions and GI measurements from the same experiment. [Ren et al., 2016](https://doi.org/10.1039/C5FO01074H)
- Singapore-style fried rice vermicelli uses the 333 g Hong Kong test serving in Table 1 and its matching GI of 54 in Table 2. [Chen et al., Tables 1 and 2](https://www.wjgnet.com/1007-9327/full/v16/i12/1512.htm)
- The four dried fruits use the single-food serving weights in Table 1 and the single-food GI results in Table 4 of the Beijing trial. Coated or sweetened fruit may have a different composition. [Zhu et al., 2018](https://www.mdpi.com/2072-6643/10/6/694)

## How the numbers work

- `gi` is the study's mean glycemic index with glucose as the reference (100).
- `studyPortionGrams` and `studyAvailableCarbsGrams` are the original experimental weights. These can be larger than a usual serving.
- `carbPer100` is `100 × studyAvailableCarbsGrams / studyPortionGrams`, rounded to three decimal places for arithmetic.
- For a matching food, available carbohydrate in a portion equals `edible grams × carbPer100 / 100`. Estimated glycemic load (GL) equals `gi × grams of available carbohydrate / 100`. GL has no glucose concentration units. [How the primary study calculates GL](https://doi.org/10.3748/wjg.v16.i12.1512)

## Numerical checks and limits

For the Singapore steamed plain bun, an 88 g experimental portion contained 50 g of available carbohydrate. Its GI of 58 gives GL 29 at 88 g or 14.5 at 44 g. For an alternate serving-size check, the Hong Kong study reports 22.1 g of available carbohydrate for its customary egg tart serving. Applying the stored GI of 45 gives 9.945, matching the published rounded GL of 10. These checks establish that the lookup and arithmetic reproduce source values. [Singapore study](https://doi.org/10.1017/S0007114518000703) · [Hong Kong study, Table 2](https://www.wjgnet.com/1007-9327/full/v16/i12/1512-T2.htm)

A photo cannot establish the variety of an unlabeled rice or the recipe of a bun. Different ripeness, cooking methods, brands and ingredients can change the result. Use a value only after checking the preparation and portion. Treat an unrecognized component as unknown. Summing component GLs gives an ingredient estimate for a mixed dish whose combined response may differ. The studies measured small groups under controlled conditions. Individual glucose changes, clinical accuracy and scanner accuracy have not been validated for Glance. [Compendium and methodology](https://pmc.ncbi.nlm.nih.gov/articles/PMC7791047/) · [Mixed rice-meal study](https://doi.org/10.1007/s00394-014-0678-z)
