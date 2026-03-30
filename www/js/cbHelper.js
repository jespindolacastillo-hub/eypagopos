////////////Couchbase Helper/////////////////

var couchbase = function(dbUrl, dbName) {
    this.dbUrl = dbUrl;
    this.dbName = dbName;
};

couchbase.prototype = {

   /*
    * Create a new database with a name that was passed in from the constructor method
    *
    * @param
    * @return Json callback response
    */
    
    createDataBase: function(){
        return this.makeRequest("PUT", this.dbUrl + this.dbName);
    },
    
    /*
     * Create a new database document
     *
     * @param    object jsonDocument
     * @return   Json callback response
     */
    createDocument: function(jsonDocument) {
        return this.makeRequest("POST", this.dbUrl + this.dbName, {}, jsonDocument);
    },
    
    /* 
     * delete a database document
     *
     * @param    string Id Document
     * @return   Json callback response
     */
    deleteDocument: function(documentId) {
        return this.makeRequest("DELETE", this.dbUrl + this.dbName + "/" + documentId);
    },    
    
    /* 
     * Update a database document
     *
     * @param    object jsonDocument
     * @return   Json callback response
     */
    updateDocument: function(documentId, jsonDocument, rev) {
        return this.makeRequest("PUT", this.dbUrl + this.dbName + "/" + documentId + "?rev=" + rev, {}, jsonDocument);
    },        
        
    /*
     * Get all documents from the database
     *
     * @param
     * @return Json callback response
     */
    getAllDocuments: function(callback) {
        return this.makeRequest("GET", this.dbUrl + this.dbName + "/_all_docs",null,null,callback);
    },

    /*
     * Get all documents from the database
     *
     * @param document_id
     * @return Json callback response
     */
    getDocument: function(jsonDocumentID) {
        return this.makeRequest("GET", this.dbUrl + this.dbName + "/" +  jsonDocumentID);
    },

    /*
     * Create a new design document with views
     *
     * @param    string designDocumentName
     * @param    object designDocumentViews
     * @return   Json callback response
     */
    createDesignDocument: function(designDocumentName, designDocumentViews) {
        var data = {
            views: designDocumentViews
        }
        return this.makeRequest("PUT", this.dbUrl + this.dbName + "/" + designDocumentName, {}, data);
    },

    /*
     * Get a design document and all views associated to insert
     *
     * @param    string designDocumentId
     * @return   Json callback response
     */
    getDesignDocument: function(designDocumentId) {
        return this.makeRequest("GET", this.dbUrl + this.dbName + "/" + designDocumentId);
    },

    /*
     * Get a design document and all views associated to insert
     *
     * @param    string designDocumentId view Name
     * @return   Json callback response
     */
    getView: function(designDocumentId, viewId) {
	    //alert(this.dbUrl + this.dbName + "/" +designDocumentId+"/_view/"+viewId+'?key="DVProduct_sku"&update_after=true');
	    
        return this.makeRequest("GET", this.dbUrl + this.dbName + "/" +designDocumentId+"/_view/"+viewId);
        
    },
    
    /*
     * Make a REST request, object data is Couchbase Data
     *
     * @param    string method
     * @param    string url
     * @param    object params
     * @param    object data
     * @return   promise
     */

    makeRequest: function(method, url, params, data,callback) {
        
        var settings = {
            method: method,
            url: url,
            async: false
        };
        if(params) {
            settings.params = params;
        }
        if(data) {
            settings.data = JSON.stringify(data);
        }
        
        settings.success = function(result){
        	if(callback){
        		callback(result);
        	}        	
            console.log("cb ok: " , JSON.stringify(result));
            return result;
        };
        settings.error = function(error){
            console.log("cb error: ", JSON.stringify(error));
            return error;
        };

        var ajax = $.ajax(settings);

		return JSON.parse(ajax.responseText);
    },

	doPush: function(cb_sync_url, async){
        statusPushCouchBase = true;
        var push = {};
        push.source  = this.dbName;    
        push.target = cb_sync_url;
        
        return this.replication(this.dbUrl + "_replicate", push, async);
        
    },

    doPull: function(cb_sync_url, replicateChannels, async){
        statusPullCouchBase = true;
	    var pull = {};
		pull.target  = this.dbName;    
	    pull.source = cb_sync_url;

		pull.filter= "sync_gateway/bychannel";
		pull.query_params= {"channels": replicateChannels};
		//pull.query_params= {"channels": "Public,D00,D00/VMSTR01_1902,D00/VMSTR01_1902/1,Store/VMSTR01_1902"};
	    return this.replication(this.dbUrl + "_replicate", pull, async);
	},
	
	replication: function(replUrl, push_data, async){
	    
		var request = {
	        url: replUrl,
            async:async,
	        processData : false,
	        type: 'POST',
	        data: JSON.stringify(push_data),
	        contentType: "application/json",
	        success: function(data) {
		        		console.log("cb Pushed: ",JSON.stringify(data));
                        /*if(statusPushCouchBase)
                            statusPushCouchBase = false;
                        else if(statusPullCouchBase)
                            statusPullCouchBase = false;*/
		    		},
	        error: function(res, status, err){ 
	        	//throw "ERROR";
		        //alert("ERROR: Could not push. " + err + ";" + JSON.stringify(res) ) ;
		    }
		};
						
	    $.ajax(request).always(function(){statusPullCouchBase = false;});
    }   
    
    
    	
};