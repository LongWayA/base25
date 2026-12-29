// @ts-check
/** 
 * @copyright Copyright (c) 2025, AnBr75 and/or its affiliates. All rights reserved.
 * @author AnBr75
 * @name pathes_web.js
 * @version created 12.09m.2025 
*/

/**
 * @fileoverview Счетчик посещений. Задаем режим и адрес вызова.
 */

let PathesWeb_R = {

      NAME: "PathesWeb_R",

      HOME: 1,
      SERVER: 2,

      // посылаем ли запрос
      // counter_js_isA20:true,
      counter_js_isA20: false,
      
      counter_js_counterGet: 'no',

      //  куда посылаем запрос. если фолс то используем локальную затычку
      //isServer:true,
      isServer: false,
      pathesState: 0, // 


      iniM() {

            if (PathesWeb_R.isServer) {
                  PathesWeb_R.pathesState = PathesWeb_R.SERVER;
            } else {
                  PathesWeb_R.pathesState = PathesWeb_R.HOME;
            }

            if (PathesWeb_R.pathesState == PathesWeb_R.SERVER) {

                  PathesWeb_R.counter_js_counterGet = 'https://alphagameset.ru/0_0_SQL_base/CountRequestsGet.php/?name=requests_base25';

            } else if (PathesWeb_R.pathesState == PathesWeb_R.HOME) {

                  PathesWeb_R.counter_js_counterGet = 'http://localhost/4_php/0_0_SQL_base/test.php';
            }

      },
};

PathesWeb_R.iniM();

export { PathesWeb_R };