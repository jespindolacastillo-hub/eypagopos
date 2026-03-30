////////////Couchbase Helper/////////////////

let DBSQLite = function(dbName, isAndroid) {
    if(isAndroid){
        this.db = openDatabase(dbName, '1.0', dbName, 100 * 2048);
    }else{//Is iOS
        this.db = window.sqlitePlugin.openDatabase({
            name: dbName,
            iosDatabaseLocation: 'Library'
        });
    }
};

DBSQLite.prototype = {

    /*
     * Create function of queries
     *
     * @param    null
     * @return   SQLite response
     */

    insertRow: function(table, objData, fSuccess){
        let columns="";
        let valQuestion="";
        let arrayData=[];
        for (let index in objData) {
            if(!objData.hasOwnProperty(index)) continue;
            columns+=index+",";
            arrayData.push(objData[index]);
            valQuestion+="?,";
        }
        columns=columns.substring(0, columns.length-1);
        valQuestion=valQuestion.substring(0, valQuestion.length-1);
        this.makeInDB('insert into '+table+' ('+columns+') values ('+valQuestion+')',arrayData,fSuccess,function(err,s){
            console.log("Error en el Query: ",'insert into '+table+' ('+columns+') values ('+valQuestion+')',arrayData,err,s);
            Plugin_Alert.showAlert("¡Ups!","Error al guardar registro","false");
        });
    },

    insert: function(table, objData, fSuccess, fError){
        let columns="";
        let valQuestion="";
        let arrayData=[];
        for (let index in objData) {
            if(!objData.hasOwnProperty(index)) continue;
            columns+=index+",";
            arrayData.push(objData[index]);
            valQuestion+="?,";
        }
        columns=columns.substring(0, columns.length-1);
        valQuestion=valQuestion.substring(0, valQuestion.length-1);
        this.makeInDB('insert into '+table+' ('+columns+') values ('+valQuestion+')',arrayData,fSuccess,fError);
    },

     insertOrReplaceRow: function(table, objData, fSuccess, error){
        let columns="";
        let valQuestion="";
        let arrayData=[];
        for (let index in objData) {
            if(!objData.hasOwnProperty(index)) continue;
            columns+=index+",";
            arrayData.push(objData[index]);
            valQuestion+="?,";
        }
        columns=columns.substring(0, columns.length-1);
        valQuestion=valQuestion.substring(0, valQuestion.length-1);

        let fError = function(err){
            console.log("error query",table, err);
            Plugin_Alert.showAlert("¡Ups!","Error al guardar registro","false");
        }
        if(error){
            fError = error;
        }
        this.makeInDB('INSERT OR REPLACE INTO '+table+' ('+columns+') values ('+valQuestion+')',arrayData,fSuccess,fError);
    },

    insertOrReplace: function(table, objData, fSuccess, fError){
       var columns="";
       var valQuestion="";
       var arrayData=[];
       for (var index in objData) {
           if(!objData.hasOwnProperty(index)) continue;
           columns+=index+",";
           arrayData.push(objData[index]);
           valQuestion+="?,";
       }
       columns=columns.substring(0, columns.length-1);
       valQuestion=valQuestion.substring(0, valQuestion.length-1);
       this.makeInDB('INSERT OR REPLACE INTO '+table+' ('+columns+') values ('+valQuestion+')',arrayData,fSuccess,fError);
       //this.makeInDB('insert into People(id, name, age) values (?,?,?)',[1, "Alex", 24],null,null);
   },

    insertArrayRows: function(table, arrayObjData, afterFunction){
        for (var key in arrayObjData) {
            if (!arrayObjData.hasOwnProperty(key)) continue;
            var objData = arrayObjData[key];
            var columns="";
            var valQuestion="";
            var arrayData=[];
            for (var index in objData) {
                if(!objData.hasOwnProperty(index)) continue;
                // if(index!="channels" && index!="id"){//Excluir
                columns+=index+",";
                arrayData.push(objData[index]);
                valQuestion+="?,";
                // }
            }
            columns=columns.substring(0, columns.length-1);
            valQuestion=valQuestion.substring(0, valQuestion.length-1);
            // alert('insert into '+table+' ('+columns+') values ('+valQuestion+')   \n'+JSON.stringify(arrayData));
            this.makeInDB('insert into '+table+' ('+columns+') values ('+valQuestion+')',arrayData,
            function(tx, rs){
            console.log(tx + "-" + rs)
             return true;
             },
             function(err){
              // alert("Insert: false <"+JSON.stringify(err)+">");
              console.log("error query",table, err);
              Plugin_Alert.showAlert("¡Ups!","Error al guardar registro","false");

              return false;
            });
            //this.makeInDB('insert into People(id, name, age) values (?,?,?)',[1, "Alex", 24],null,null);
        }
        if(afterFunction)
            afterFunction();

    },

    selectRows: function(table, arrayColumns, condition, arrayData, functionSuccess, functionError){
        //columns
        var columns="";
        for (var index = 0; index < arrayColumns.length; index++) {
            columns+=arrayColumns[index]+",";
        }
        columns=columns.substring(0, columns.length-1);

      //condition
        var varCondition="";//WHERE age > ?
       if(condition!=""){
            varCondition = "WHERE "+condition;
       }

       var functionErr = function(err) {
            console.log("error query",table, err);
            // alert("Error al generar la consulra: "+err.message);
            Plugin_Alert.showAlert("¡Ups!","Error al generar la consulta","false");
            return false;
        };
       if(functionError){
            functionErr = functionError;
       }

        this.makeInDB('SELECT '+columns+' FROM '+table+' '+varCondition, arrayData, functionSuccess, functionErr);
    },

    updateRows: function(table, objDataModify, condition, arrayDataCondition,fSuccess){
        var values = "";//name = ?, age = ?
        var arrayData = [];
        for (var index in objDataModify) {
            if(!objDataModify.hasOwnProperty(index)) continue;
            values+=index+" = ?,";
            arrayData.push(objDataModify[index]);
        }
        values=values.substring(0, values.length-1);

        //condition
        var varCondition="";//WHERE age > ?
       if(condition!=""){
            varCondition = "WHERE "+condition;
       }

        //Agregar datos en array
        for (var index = 0; index < arrayDataCondition.length; index++) {
            arrayData.push(arrayDataCondition[index]);
        }

        this.makeInDB('UPDATE '+table+' SET '+values+' '+varCondition,arrayData,fSuccess,function(err){
                // alert("No se pudo cambiar la información, intente mas tarde");
                console.log("Error en el update: ",err);
                Plugin_Alert.showAlert("¡Ups!","No se pudo cambiar la información, intente mas tarde","false");
        });
        // this.makeInDB('UPDATE People SET name = ?, age = ? WHERE id = ?',["Oscar", 26, 2],null,null);
    },

    update: function(table, objDataModify, condition, arrayDataCondition,fSuccess, fError){
        var values = "";//name = ?, age = ?
        var arrayData = [];
        for (var index in objDataModify) {
            if(!objDataModify.hasOwnProperty(index)) continue;
            values+=index+" = ?,";
            arrayData.push(objDataModify[index]);
        }
        values=values.substring(0, values.length-1);

        //condition
        var varCondition="";//WHERE age > ?
        if(condition!=""){
            varCondition = "WHERE "+condition;
        }

        //Agregar datos en array
        for (var index = 0; index < arrayDataCondition.length; index++) {
            arrayData.push(arrayDataCondition[index]);
        }

        this.makeInDB('UPDATE '+table+' SET '+values+' '+varCondition,arrayData,fSuccess,fError);
    },

    deleteRow: function(table, condition, arrayDataCondition, functionSuccess, functionError){
        //condition
        var varCondition="";//WHERE age > ?
       if(condition!=""){
            varCondition = "WHERE "+condition;
       }
       var fSuccess = null;
       var fError = null;

       if(functionSuccess){
        fSuccess = functionSuccess;
       }
       if(functionError){
        fError = functionError;
       }

        this.makeInDB('DELETE FROM '+table+' '+varCondition,arrayDataCondition,fSuccess,fError);
        // this.makeInDB('DELETE FROM People WHERE id = ?',[1],null,null);
    },
    /*
     * Runs a query in SQLite
     *
     * @param    string query
     * @param    array params
     * @param    function function in case of success
     * @param    function function in case of Error
     * @return   Array (true or false and response)
     */
    makeInDB: function(query, arrayData, fSuccess, fError){
        let sendCrashlytics = function(mensaje, params){
            try {
                // Código que puede generar un error
                throw new Error(mensaje);
              } catch (error) {
                // Configura información adicional sobre el error y el usuario
                for (let prop in params) {
                    if (params.hasOwnProperty(prop)) {
                      FirebasePlugin.setCrashlyticsCustomKey(prop, params[prop]);
                    }
                }
                FirebasePlugin.setCrashlyticsUserId(idTienda);
                // Envía el error a Crashlytics
                FirebasePlugin.logError(error.message);
              }
         }
        this.db.transaction(function(tx) {
            try {
                tx.executeSql(query,arrayData,fSuccess,function(err, errs){
				    console.log("Error catch",err,errs,query);
                    let objParams={
                        "consulta":query,
                        "data":JSON.stringify(arrayData),
                        "error":JSON.stringify(err)+" - "+JSON.stringify(errs)
                        };
                        sendCrashlytics("makeInDB: Error catc",objParams);
                    fError(err);
                });
            }catch(err){
				        console.log("Error catch",err,query);
                let objParams={
                    "consulta":query,
                    "data":JSON.stringify(arrayData),
                    "error":JSON.stringify(err)
                    };
                sendCrashlytics("makeInDB: Error catc",objParams);
                fError(err);
            }
        }, function(err) {
            console.log("¡Ups!","Error en la Base de Datos",err.message);
            let objParams={
                "consulta":query,
                "data":JSON.stringify(arrayData),
                "error":JSON.stringify(err)
              };
            sendCrashlytics("makeInDB: Error al ejecutar query",objParams);
            fError(err);
        });
    },
    makeInDBWithVar: function(functionAccions){//functionAccions = function(tx){ your_function(tx, parameter1, parameter2)
        this.db.transaction(functionAccions, function(err) {
            // alert("Error processing SQL '"+query+"': "+err);
            console.log("¡Ups!","Error en la Base de Datos",err);
        });

    },
    closeDB: function(){
        this.db.close(function() {
            console.log('database is closed ok');
        }, function(error) {
            console.log('ERROR closing database');
        });

     }
}
