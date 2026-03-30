function trimString(s) {
  var l=0, r=s.length -1;
  while(l < s.length && s[l] == ' ') l++;
  while(r > l && s[r] == ' ') r-=1;
  return s.substring(l, r+1);
}

function compareObjects(o1, o2) {
  var k = '';
  for(k in o1) if(o1[k] != o2[k]) return false;
  for(k in o2) if(o1[k] != o2[k]) return false;
  return true;
}

function itemExists(haystack, needle) {
  for(var i=0; i<haystack.length; i++) if(compareObjects(haystack[i], needle)) return true;
  return false;
}

/*var objects = [
  {
    "foo" : "bar",
    "bar" : "sit",
  },
  {
    "foo" : "lorem",
    "bar" : "ipsum",
    "other" : [{
       "other1" : "one1",
       "other2" : "2"
     }]
  },
  {
    "foo" : "dolor blor",
    "bar" : "amet blo"
  }  
];*/

/*var objects = [
{
  "id": "DVProductInventory_1902_7501000911264",
  "salePrice": 25,
  "buyPrice": 24,
  "profit": 1,
  "rotation": 5,
  "stock": 10,
  "name": "CAFE SOLUBLE NESCAFE CLASICO BOTE DE VIDRIO",
  "barcode": "7501000911264",
  "categoryId": 4,
  "favorite": false,
  "topSelling": false,
  "productId": 1,
  "storeId": 1902,
  "measure": [{
    "id": "MSMeasurementUnit_3",
    "documentType": "MSMeasurementUnit",
    "name": "PZA",
    "relationalId": 3,
    "description": "piezas"
  }],
  "mtrProductId": 66113,
  "bulk": false,
  "quantity": 20,
  "lastUpdate": "2015-09-01T00:00:00.000Z",
  "documentType": "DVProductInventory",
  "rCodebarTypeId": 0,
  "creationDate": "2015-01-01T00:00:00.000Z",
  "bkt": null,
  "rsc": [{
    "url": null,
    "path": null,
    "type": null
  }],
  "channels": [
    "Store/VMSTR01_1902"
  ]
}  
];*/

function searchFor(toSearch, objects) {
  var results = [];
  toSearch = trimString(toSearch); // trim it
  for(var i=0; i<objects.length; i++) {
    for(var key in objects[i]) {
      var value = objects[i][key];
      /* Valida descarta los valores nulos. */
      if (value != null) {
        /* Convierte el valor de búsqueda en String, si no,
        la búsqueda no se ejecuta de manera correcta. */
        value = value.toString();
        //console.log(value);
        if(value.indexOf(toSearch)!=-1) {
          if(!itemExists(results, objects[i])) results.push(objects[i]);
        } 
      }
    }
  }
  return results;
}

//console.log(searchFor('7501000911264', objects));