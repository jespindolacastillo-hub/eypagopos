  var DELETE = "0";
  var INSERT_OR_UPDATE = "1";
  var _INSERT_OR_UPDATE = "2";
  var _DELETE = "3";

  /** BANCOS */
  var BANCOS_DELETE_QUERY = "DELETE from tb_bancos_vm where banco_id in (";
  var BANCOS_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_bancos_vm " +
            "(banco_id, ban_nombre, ban_descripcion) " +
            "VALUES ";

    /** CUENTAS */
    var CUENTAS_DELETE_QUERY = "DELETE from tb_catalogo_cuentas_vm where id_cuenta in (";
    var CUENTAS_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_catalogo_cuentas_vm " +
            "(id_cuenta, numeroCuenta, nombre, idBanco, sucursal, observaciones, clabe, tipo) " +
            "VALUES ";

    /** SUBCATEGORIA */
    var SUBCATEGORIA_DELETE_QUERY = "DELETE from tb_subcategoria where id in (";
    var SUBCATEGORIA_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_subcategoria " +
            "(id, nombre, descripcion) " +
            "VALUES ";

    /** UNIDADMEDIDA */
    var UNIDAD_MEDIDA_DELETE_QUERY = "DELETE from tb_unidad_medida where id in (";
    var UNIDAD_MEDIDA_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_unidad_medida " +
            "(id, nombre, descripcion, unb, ung) " +
            "VALUES ";

    /** FABRICANTE */
    var FABRICANTE_DELETE_QUERY = "DELETE from tb_fabricante where id in (";
    var FABRICANTE_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_fabricante " +
            "(id, nombre) " +
            "VALUES ";

    /** DISTRIBUIDOR */
    var DISTRIBUIDOR_DELETE_QUERY = "DELETE from tb_distribuidor where id in (";
    var DISTRIBUIDOR_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_distribuidor " +
            "(id, nombre, descripcion) VALUES ";

    /** PRODUCTO */
    var PRODUCTOS_DELETE_QUERY = "DELETE from tb_productos where id in (";
    var PRODUCTOS_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_productos " +
            "(id, nombre, descripcion, idUnidadDeMedida, idSubcategoria, idFabricante, codigoBarras, " +
            "cantidad, isMultiprod, existeIMG, isAgranel, precioVentaMercado, precioCompraMercado, forzarPrecio, precioVenta,isOferta) VALUES ";

    /** PRODUCTO INVENTARIO*/
    var INVENTARIO_DELETE_QUERY = "DELETE from tb_inventario where id in (";
    var INVENTARIO_INSERT_OR_UPDATE_QUERY = "UPDATE tb_inventario ";

    /** OFERTA DETALLISTA */
    var OFERTA_DETALLISTA_DELETE_QUERY = "DELETE from tb_oferta_detallista where id in (";
    var OFERTA_DETALLISTA_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_oferta_detallista " +
            "(id, idFrab, idProducto, fechaInicio, fechaFin, descripcion, idTipoOferta, idSubCat, comprar, regalar, ofertasPermitidas, " +
            "ofertasAplicadas, reembolso, oferd_instant_winner, ofertaChecada, idTipoReembolso, idTipoOfertaPresentacion, forzarOferta) VALUES ";

    /** PRODUCTO OFERTA DETALLISTA */
    var PRODUCTO_OFERTA_DETALLISTA_DELETE_QUERY = "DELETE from tb_producto_oferta_detallista_vm where id in (";
    var PRODUCTO_OFERTA_DETALLISTA_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_producto_oferta_detallista_vm " +
            "(id, idOferta, idProducto, precioSugVenta, precioNuevo, reembolso, banderaBase, forzarPrecio, nivel) VALUES ";

    /** LEALTAD SHOPPER */
    var LEALTAD_SHOPPER_DELETE_QUERY = "DELETE from tb_lealtad_shopper where id in (";
    var LEALTAD_SHOPPER_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_lealtad_shopper " +
            "(id, descripcion, tipo_lealtad_shopper_id, frecuencia, numero_venta, rango_inicio, rango_fin, fecha_inicio, " +
            "fecha_fin, numero_total, numero_diario_contador, fab_id, monto_limite, monto_minimo, status, obligado, all_shopper, " +
            "contador_ventas, nombre_imagen, nombre_sonido, all_ticket) VALUES ";

    /** LEALTAD SHOPPER SHOPPER */
    var LEALTAD_SHOPPER_SHOPPER_DELETE_QUERY = "DELETE from tb_lealtad_shopper_shopper where id in (";
    var LEALTAD_SHOPPER_SHOPPER_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_lealtad_shopper_shopper " +
            "(id, userId) VALUES ";

    /** LIMITES DE OFERTA */
    var LIMITES_OFERTA_DELETE_QUERY = "DELETE from tb_limites_oferta where id in (";
    var LIMITES_OFERTA_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_limites_oferta " +
            "(id, oferd_id, prod_id, dia_id, limite_ventas_diario, limite_ventas_diario_contador, limite_prod_x_ticket, " +
            "frecuencia, ultima_frecuencia, ventas_x_frecuencia, status) VALUES ";

    /** MOTIVOS FRAUDE */
    var MOTIVOS_FRAUDE_DELETE_QUERY = "DELETE from tb_motivos_fraude where id in (";
    var MOTIVOS_FRAUDE_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_motivos_fraude " +"(id, descripcion) VALUES ";

    /** MULTI PRODUCTOS */
    var MULTIPRODUCTOS_DELETE_QUERY = "DELETE from tb_multiproducto where id in (";
    var MULTIPRODUCTOS_INSERT_OR_UPDATE_QUERY = "INSERT OR REPLACE INTO tb_multiproducto " +"(id, idProdPqt, cantidad) VALUES ";

//Función que valida que tablas actualizar al actualizar catalogos.
var updateCatalogs = function(catalogo){
  var queriesList = [];

  //TBBanco
   if(catalogo.CB)
      queriesList.push(updateVersion(catalogo.CB,BANCOS_DELETE_QUERY,BANCOS_INSERT_OR_UPDATE_QUERY,"CB"));
  //TBCuentas
   if(catalogo.CC)
    queriesList.push(updateVersion(catalogo.CC,CUENTAS_DELETE_QUERY,CUENTAS_INSERT_OR_UPDATE_QUERY,"CC"));
  //TBSubcategoria
   if(catalogo.S)
      queriesList.push(updateVersion(catalogo.S,SUBCATEGORIA_DELETE_QUERY,SUBCATEGORIA_INSERT_OR_UPDATE_QUERY,"S"));
  //TBUnidadMedida
   if(catalogo.UM)
      queriesList.push(updateVersion(catalogo.UM,UNIDAD_MEDIDA_DELETE_QUERY,UNIDAD_MEDIDA_INSERT_OR_UPDATE_QUERY,"UM"));
  //TBDistribuidor
   if(catalogo.D)
     queriesList.push(updateVersion(catalogo.D,DISTRIBUIDOR_DELETE_QUERY,DISTRIBUIDOR_INSERT_OR_UPDATE_QUERY,"D"));
  //TBFabricante
  if(catalogo.F)
     queriesList.push(updateVersion(catalogo.F,FABRICANTE_DELETE_QUERY,FABRICANTE_INSERT_OR_UPDATE_QUERY,"F"));
 //TBProducto
  if(catalogo.P){
        queriesList.push(updateVersion(catalogo.P,PRODUCTOS_DELETE_QUERY,PRODUCTOS_INSERT_OR_UPDATE_QUERY,"P"));
        let resp = updateVersion(catalogo.P,PRODUCTOS_DELETE_QUERY,"","INV");

        let arrayUpdates = resp[0].substring(0, resp[0].length - 2).split(";");
        for (var i = 0; i < arrayUpdates.length; i++) {
                if(arrayUpdates[i] !="")
                        queriesList.push([arrayUpdates[i]+";"]);
        }
  }
 //TBOfertaDetallista
  if(catalogo.OD)
    queriesList.push(updateVersion(catalogo.OD,OFERTA_DETALLISTA_DELETE_QUERY,OFERTA_DETALLISTA_INSERT_OR_UPDATE_QUERY,"OD"));
 //TBProductoOfertaDetallista
  if(catalogo.ODP)
     queriesList.push(updateVersion(catalogo.ODP,PRODUCTO_OFERTA_DETALLISTA_DELETE_QUERY,PRODUCTO_OFERTA_DETALLISTA_INSERT_OR_UPDATE_QUERY,"ODP"));
 //TBLealtadShopper
  if(catalogo.LS)
     queriesList.push(updateVersion(catalogo.LS,LEALTAD_SHOPPER_DELETE_QUERY,LEALTAD_SHOPPER_INSERT_OR_UPDATE_QUERY,"LS"));
 //TBLealtadShopperShopper
  if(catalogo.LSS)
    queriesList.push(updateVersion(catalogo.LSS,LEALTAD_SHOPPER_SHOPPER_DELETE_QUERY,LEALTAD_SHOPPER_SHOPPER_INSERT_OR_UPDATE_QUERY,"LSS"));
 //TBLimitesProductoPorOferta
  if(catalogo.LODP)
     queriesList.push(updateVersion(catalogo.LODP,LIMITES_OFERTA_DELETE_QUERY,LIMITES_OFERTA_INSERT_OR_UPDATE_QUERY,"LODP"));
 //TBMotivosFraude
  if(catalogo.MF)
     queriesList.push(updateVersion(catalogo.MF,MOTIVOS_FRAUDE_DELETE_QUERY,MOTIVOS_FRAUDE_INSERT_OR_UPDATE_QUERY,"MF"));
 //TBMultiproductos
  if(catalogo.PP)
    queriesList.push(updateVersion(catalogo.PP,MULTIPRODUCTOS_DELETE_QUERY,MULTIPRODUCTOS_INSERT_OR_UPDATE_QUERY,"PP"));

  //Versión Catalogos
    if(catalogo.version)
    queriesList.push([catalogo.version]);

  return getSepareteQuery(queriesList);
};

 var getSepareteQuery = function(queriesList){
   var queries = [];
   if (queriesList.length > 0) {
     $.each(queriesList,function(key,catalog){

        $.each(catalog,function(key,querie){
          queries.push(querie);
        });

     });
    }

    return queries;
 };

var updateVersion = function(catalogo,queryDelete,queryUpsert,tabla){
  var thereAreSomeToDelete = false;
  var thereAreSomeToInsertOrUpdate = false;

  $.each(catalogo,function(index,value){
    if(tabla === "LODP")
       value.id=value.lodp;
    else if(tabla === "PP")
       value.id=value.idp;
    else if(tabla === "CC")
       value.id=value.idc;

    switch (value.st) {
                    case DELETE:
                        queryDelete+=value.id+",";
                        thereAreSomeToDelete = true;
                        break;
                    case INSERT_OR_UPDATE:
                        var stringToAppend = getQueryAppend(value,tabla);
                        if (stringToAppend != null && stringToAppend.length > 0) {
                            queryUpsert+=stringToAppend;
                            thereAreSomeToInsertOrUpdate = true;
                        }
                        break;
                    case _INSERT_OR_UPDATE:
                        var stringAppend = getQueryAppend(value,tabla);
                        if (stringAppend != null && stringAppend.length > 0) {
                            queryUpsert+=stringAppend;
                            thereAreSomeToInsertOrUpdate = true;
                        }
                        break;
                    case _DELETE:
                        queryDelete+="'"+value.id+"',";
                        thereAreSomeToDelete = true;
                        break;
                }
});
 return getQuery(queryDelete, queryUpsert, thereAreSomeToDelete, thereAreSomeToInsertOrUpdate);
};

var getQuery = function(queryDelete, queryUpsert, thereAreSomeToDelete, thereAreSomeToInsertOrUpdate){
       var queries = [];
       if (thereAreSomeToDelete) {
           queryDelete=queryDelete.slice(0, queryDelete.length - 1);
           queryDelete+=");";
           queries.push(queryDelete);
       }

       if (thereAreSomeToInsertOrUpdate) {
           queryUpsert = queryUpsert.slice(0, queryUpsert.length - 1);
           queryUpsert+=";";
           queries.push(queryUpsert);
       }

       return queries;
   };

   var getQueryAppend = function(bean,tabla){
        var queryUpsert = "";

         if(tabla === "CB"){  //TBBanco

           queryUpsert = "(COALESCE((SELECT banco_id FROM tb_bancos_vm "
                    +"where banco_id='"+ bean.id+"'), '"+ bean.id+"'),'"
                   +bean.nom+"','"
                   +bean.desc+"');";

         } else if(tabla === "CC"){ //TBCuentas

            queryUpsert="(COALESCE((SELECT id_cuenta FROM tb_catalogo_cuentas_vm "
                   +"where id_cuenta='"+ bean.idc+"'), '"+ bean.idc+"'),'"
                   +bean.num+"','"
                   +bean.desc+"','"
                   +bean.idb+"','"
                   +bean.suc+"','"
                   +bean.obs+"','"
                   +bean.ccbe+"','"
                   +bean.td+"'),";

        } else if(tabla === "S"){  //TBSubcategoria

          queryUpsert = "(COALESCE((SELECT id FROM tb_subcategoria "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.nom+"','"
                  +bean.desc+"'),";

        } else if(tabla === "UM"){  //TBUnidadMedida

          queryUpsert="(COALESCE((SELECT id FROM tb_unidad_medida "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.nom+"','"
                  +bean.desc+"','"
                  +bean.umb+"','"
                  +bean.umg+"'),";

        } else if(tabla === "D"){  //TBDistribuidor

          queryUpsert="(COALESCE((SELECT id FROM tb_distribuidor "
                  +"where id='"+ bean.id+"'),'"+ bean.id+"'),'"
                  +bean.nom+"','"
                  +bean.desc+"'),";

        } else if(tabla === "F"){ //TBFabricante

          queryUpsert="(COALESCE((SELECT id FROM tb_fabricante "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.nom+"'),";

        } else if(tabla === "P"){  //TBProducto
          "INSERT OR REPLACE INTO tb_productos " +
                  "(id, nombre, descripcion, idUnidadDeMedida, idSubcategoria, idFabricante, codigoBarras, " +
                  "cantidad, isMultiprod, existeIMG, isAgranel, precioVentaMercado, precioCompraMercado, forzarPrecio, precioVenta,isOferta) VALUES ";
          var precioVenta = "0.0";
          var forzarPrecio = "1";
          if (bean.pf === "") {
              forzarPrecio = "0";
          } else {
              precioVenta = bean.pf;
          }
          queryUpsert="('"+bean.id+"','"
                  +bean.nom+"','"
                  +bean.desc+"','"
                  +bean.idum+"','"
                  +bean.idsc+"','"
                  +bean.idf+"',"
                  +"COALESCE((SELECT codigoBarras FROM tb_productos "
                  +"where codigoBarras='"+ bean.cb+"'), '"+ bean.cb+"'),'"
                  +bean.cnt+"','"
                  +bean.pqt+"','"
                  +bean.eimg+"','"
                  +bean.pg+"','"
                  +bean.pmv+"','"
                  +bean.pmc+"','"
                  +forzarPrecio+"','"
                  +precioVenta+"','"
                  +bean.of+"'),";

        } else if(tabla === "INV"){  //TBP Inventario
                // id = '"+ bean.id 
                queryUpsert = "UPDATE tb_inventario SET   nombre = '"+bean.nom
                +"',  descripcion = '"+bean.desc
                +"',  idUnidadDeMedida = '"+bean.idum
                +"',  idSubcategoria = '"+bean.idsc
                +"',  idFabricante = '"+bean.idf
                +"',  isMultiprod = '"+bean.pqt
                +"',  isAgranel = '"+bean.pg
                +"',  precioVentaMercado = '"+bean.pmv
                +"',  precioCompraMercado = '"+bean.pmc
                // +"',  isOferta = '"+bean.of
                +"' WHERE codigoBarras = '"+bean.cb+"'; ";

        } else if(tabla === "OD"){  //TBOfertaDetallista

          queryUpsert="(COALESCE((SELECT id FROM tb_oferta_detallista "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.idf+"','"
                  +bean.idp+"','"
                  +bean.fi+"','"
                  +bean.ff+"','"
                  +bean.desc+"','"
                  +bean.idt+"','"
                  +bean.idsc+"','"
                  +bean.cm+"','"
                  +bean.rg+"','"
                  +bean.idpr+"','"
                  +bean.apl+"','"
                  +bean.rm+"','"
                  +bean.iw+"','"
                  +bean.sts+"','"
                  +bean.cree+"','"
                  +bean.cmp+"','"
                  +bean.of+"'),";

        } else if(tabla === "ODP"){  //TBProductoOfertaDetallista

          queryUpsert="(COALESCE((SELECT id FROM tb_producto_oferta_detallista_vm "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.ido+"'),'"
                  +bean.idp+"','"
                  +bean.ps+"','"
                  +bean.pv+"','"
                  +bean.rm+"','"
                  +bean.odpb+"','"
                  +bean.of+"','"
                  +bean.ofn+"'),";

        } else if(tabla === "LS"){  //TBLealtadShopper

          queryUpsert="(COALESCE((SELECT id FROM tb_lealtad_shopper "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.d+"','"
                  +bean.tls+"','"
                  +bean.f+"','"
                  +bean.nv+"','"
                  +bean.ri+"','"
                  +bean.rf+"','"
                  +bean.fi+"','"
                  +bean.ff+"','"
                  +bean.nt+"','"
                  +0+"','"
                  +bean.nd+"','"
                  +0+"','"
                  +bean.fa+"','"
                  +bean.mn+"','"
                  +bean.ml+"','"
                  +bean.st+"','"
                  +bean.ob+"','"
                  +bean.ash+"','"
                  +0+"','"
                  +bean.img+"','"
                  +bean.sn+"','"
                  +bean.atk+"'),";

        } else if(tabla === "LSS"){  //TBLealtadShopperShopper

          queryUpsert="(COALESCE((SELECT id FROM tb_lealtad_shopper_shopper "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.usid+"'),";

        } else if(tabla === "LODP"){  //TBLimitesProductoPorOferta

          queryUpsert="(COALESCE((SELECT id FROM tb_limites_oferta "
                  +"where id='"+ bean.lodp+"'), '"+ bean.lodp+"'),'"
                  +bean.of+"','"
                  +bean.prd+"','"
                  +bean.di+"','"
                  +bean.lvd+"','"
                  +0+"','"
                  +bean.lpt+"','"
                  +bean.f+"','"
                  +bean.uf+"','"
                  +bean.vf+"','"
                  +bean.st+"'),";

        } else if(tabla === "MF"){ //TBMotivosFraude

          queryUpsert="(COALESCE((SELECT id FROM tb_motivos_fraude "
                  +"where id='"+ bean.id+"'), '"+ bean.id+"'),'"
                  +bean.de+"'),";

        } else if(tabla === "PP"){  //TBMultiproductos

          queryUpsert="('"+bean.idp+"','"
                  +bean.idpp+"','"
                  +bean.c+"'),";

        }

        return queryUpsert;
    }
