/* WEBWORKER */

var totalWins = 0;
var totalLosses = 0;
var g_tmpLists = [];
var g_tmpRowLists = [];
for (var i = 0; i < 50; i++) {
    g_tmpLists.push([0,0,0,0,0,0,0,0]);
    g_tmpRowLists.push([0,0,0,0,0,0,0,0]);
}



self.onmessage = function(e) {  
	totalWins = 0;
	totalLosses = 0;
	var aiIterations = e.data[1][0];
	var board = e.data;
	board[1][0] = 0;
	var tmpAIMove = aiMoveManager(board, aiIterations);
	for (var i=0; i<39 && tmpAIMove === 0; i++){
		tmpAIMove = aiMoveManager(board, aiIterations-i);
	}
	self.postMessage(tmpAIMove);
}

function aiMoveManager(tmpBoard, tmpIterations)
{
	var tmpList = g_tmpLists[tmpIterations];

	tmpList = eliminateFullColumns(tmpBoard, tmpList); /* list of columns available for moving into */
	var tmpRatioList = [0,0,0,0,0,0,0,0];
    	if (tmpList[1] === -1 && tmpList[2] === -1 && tmpList[3] === -1 && tmpList[4] === -1 && tmpList[5] === -1 && tmpList[6] === -1 && tmpList[7] === -1) {
		return false; //because all columns are full.
	} 
	var tmpRowList = giveRowList(tmpBoard, tmpList, tmpIterations); /* proper row corisponding to open columns */
	for (var count = 1; count <=7; count++){
		if (tmpList[count] === 0){
			tmpBoard[count][tmpRowList[count]] = 2;
			if (aiCheckForWin(tmpBoard, count, 2) === true){
				tmpBoard[count][tmpRowList[count]] = 0;
				return(count);
			}
		tmpBoard[count][tmpRowList[count]] = 0;
		}
	}
	for (var count = 1; count <=7; count++){
		if (tmpList[count] === 0){
			tmpBoard[count][tmpRowList[count]] = 1;
			if (aiCheckForWin(tmpBoard, count, 1) === true){
				tmpBoard[count][tmpRowList[count]] = 0;
				return(count);
			}
			tmpBoard[count][tmpRowList[count]] = 0;
		}
	}
	if (tmpIterations>1){
		for (var count = 1; count <=7; count++){
			if (tmpList[count] === 0){
				totalWins=0;
				totalLosses=0;
				tmpBoard[count][tmpRowList[count]] = 2;
				tmpList[count] = aiMovep1(tmpIterations-1, tmpBoard);
				tmpBoard[count][tmpRowList[count]] = 0;
				tmpRatioList[count] = totalWins/totalLosses;
			}
		} 
	}
	var tmpSelectFromList = [0];
	for (var count = 1; count <= 7; count ++){
		if (tmpList[count] === 0){
			tmpSelectFromList.push(count);
		}   
	}

	/* This does a couple of things. First it check if it is the last chance at a move and forces a random move. */
	/* If it hasn't selected a completely random move, then it selects a move (at random) from a list of approved moves */
	/* lastly it ... just picks the highest rated move? */
	if (tmpSelectFromList.length === 1 && tmpIterations === 0){ /* if there is no good moves. force pick a bad one at random */
		tmpList = eliminateFullColumns(tmpBoard, tmpList); /* list of columns available for moving into */
		tmpSelectFromList = [0];
		for (var count = 1; count <= 7; count ++){
			if (tmpList[count] === 0){
				tmpSelectFromList.push(count);
            		}   
        	}
		var randomnumber=Math.floor(Math.random()*(tmpSelectFromList.length -1))
		randomnumber = randomnumber + 1;
		return(tmpSelectFromList[randomnumber]);
	}
	
	/* select the highest ratio value as a move */
	var tmpHigh = 0;
	var tmpHighColumn = 0;
	for (var count = 1; count <= 7; count ++){
		if (tmpList[count]===0){
			if (tmpRatioList[count] > tmpHigh){ tmpHigh = tmpRatioList[count]; tmpHighColumn = count;}
		}	
	}
	if (tmpHighColumn > 0){
		return tmpHighColumn;
	}
	var randomnumber=Math.floor(Math.random()*(tmpSelectFromList.length -1));
	randomnumber = randomnumber + 1;
	if (tmpSelectFromList.length === 1){
    		return(0);
	}	
	return(tmpSelectFromList[randomnumber]);
}





function aiMovep2(tmpIterations,tmpBoard)
{
	var tmpList = g_tmpLists[tmpIterations];

	tmpList = eliminateFullColumns(tmpBoard, tmpList); /* list of columns available for moving into */
	if (tmpList[1] === -1 && tmpList[2] === -1 && tmpList[3] === -1 && tmpList[4] === -1 && tmpList[5] === -1 && tmpList[6] === -1 && tmpList[7] === -1) {
		return 0;
	} else {
		var tmpRowList = giveRowList(tmpBoard, tmpList, tmpIterations); /* proper row corisponding to open columns */
		for (var count = 1; count <=7; count++){
			if (tmpList[count] === 0){
				tmpBoard[count][tmpRowList[count]] = 2;
				if (aiCheckForWin(tmpBoard, count, 2) === true){
					totalWins=totalWins+1;
					tmpBoard[count][tmpRowList[count]] = 0;
					return 1;
				}
				if (tmpIterations > 1){
					tmpList[count] = aiMovep1(tmpIterations-1, tmpBoard);
            				if (tmpList[count] === 1){
						totalWins=totalWins+8;
						tmpBoard[count][tmpRowList[count]] = 0;
						return 1;
					}
				}
				tmpBoard[count][tmpRowList[count]] = 0;
			}
        	}
		if (tmpList[1] === -1 && tmpList[2] === -1 && tmpList[3] === -1 && tmpList[4] === -1 && tmpList[5] === -1 && tmpList[6] === -1 && tmpList[7] === -1) {
			return -1;
		}
    	}
	return 0;
}





function aiMovep1(tmpIterations, tmpBoard)
{
	var tmpList = g_tmpLists[tmpIterations];

	tmpList = eliminateFullColumns(tmpBoard, tmpList); /* list of columns available for moving into */
	if (tmpList[1] === -1 && tmpList[2] === -1 && tmpList[3] === -1 && tmpList[4] === -1 && tmpList[5] === -1 && tmpList[6] === -1 && tmpList[7] === -1) {
		return 0;
	} else {
		var tmpRowList = giveRowList(tmpBoard, tmpList, tmpIterations); /* proper row corisponding to open columns */
		for (var count = 1; count <=7; count++){
            		if (tmpList[count] === 0){
				tmpBoard[count][tmpRowList[count]] = 1;
				if (aiCheckForWin(tmpBoard, count, 1) === true){
					totalLosses=totalLosses+1;
					tmpBoard[count][tmpRowList[count]] = 0;
					return -1;
				}
				if (tmpIterations > 1){
					tmpList[count] = aiMovep2(tmpIterations-1, tmpBoard);
                			if (tmpList[count] === -1){
						totalLosses=totalLosses+1;tmpBoard[count][tmpRowList[count]] = 0;
						return -1;
					}
				}
				tmpBoard[count][tmpRowList[count]] = 0;
			}
		}
		if ((tmpList[1] === -1 || tmpList[1] === 1) && (tmpList[2] === -1 || tmpList[2] === 1) && (tmpList[3] === -1 || tmpList[3] === 1) && (tmpList[4] === -1 || tmpList[4] === 1) && (tmpList[5] === -1 || tmpList[5] === 1) && (tmpList[6] === -1 || tmpList[6] === 1) && (tmpList[7] === -1 || tmpList[7] === 1)) {
			return 1;
		}
	}
	return 0;
}





function giveRowList(tmpBoard, goodColumns, tmpIterations)
{
	var tmpRows = g_tmpRowLists[tmpIterations];
	for (var count = 1; count <= 7; count++){
		if (goodColumns[count] === 0){
			var colData = tmpBoard[count];
			if (colData[1] === 0){
				tmpRows[count] = 1;   
			} else if (colData[2] === 0){
				tmpRows[count] = 2;
			} else if (colData[3] === 0){
				tmpRows[count] = 3;
			} else if (colData[4] === 0){
				tmpRows[count] = 4;
			} else if (colData[5] === 0){
				tmpRows[count] = 5;
			} else if (colData[6] === 0){
				tmpRows[count] = 6;
			}
		}
	}
	return tmpRows;   
}





function eliminateFullColumns(tmpBoard, tmpList)
{
	tmpList[0] = 0;
	tmpList[1] = tmpBoard[1][6] === 0 ? 0 : -1;
	tmpList[2] = tmpBoard[2][6] === 0 ? 0 : -1;
	tmpList[3] = tmpBoard[3][6] === 0 ? 0 : -1;
	tmpList[4] = tmpBoard[4][6] === 0 ? 0 : -1;
	tmpList[5] = tmpBoard[5][6] === 0 ? 0 : -1;
	tmpList[6] = tmpBoard[6][6] === 0 ? 0 : -1;
	tmpList[7] = tmpBoard[7][6] === 0 ? 0 : -1;
	return tmpList;
}





/*
################################################################
After this, it's all code to check for a win. Very simple but very long.
################################################################
*/

function aiCheckForWin(tmpBoard, tmpColumn, tmpPlayer)
{
    var tmpRow = 0;
    var colData = tmpBoard[tmpColumn];
    if (colData[1] === 0){
        tmpRow = 0;
    } else if (colData[2] === 0){
        tmpRow = 1;
    } else if (colData[3] === 0){
        tmpRow = 2;
    } else if (colData[4] === 0){
        tmpRow = 3;
    } else if (colData[5] === 0){
        tmpRow = 4;
    } else if (colData[6] === 0){
        tmpRow = 5;
    } else {
        tmpRow = 6;
    }
 

 
/*
o###
#o##
##o#
###o
*/
 
    /* up and to the left */   
    if (tmpColumn >=4 && tmpRow <= 3 ){
        if (tmpBoard[tmpColumn-1][tmpRow+1] === tmpPlayer && tmpBoard[tmpColumn-2][tmpRow+2] === tmpPlayer && tmpBoard[tmpColumn-3][tmpRow+3] === tmpPlayer){
            return true;
        }
    }
     /* almost up and to the left */   
   if (tmpColumn >=3 && tmpRow <= 4 && tmpColumn <=6 && tmpRow >=2){
        if (tmpBoard[tmpColumn-1][tmpRow+1] === tmpPlayer && tmpBoard[tmpColumn-2][tmpRow+2] === tmpPlayer && tmpBoard[tmpColumn+1][tmpRow-1] === tmpPlayer){
            return true;
        }
    }
 
    /* almost down and to the right */
    if (tmpColumn <=5 && tmpRow >=3 && tmpColumn >=2 && tmpRow <= 5){
        if (tmpBoard[tmpColumn+1][tmpRow-1] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow-2] === tmpPlayer && tmpBoard[tmpColumn-1][tmpRow+1] === tmpPlayer){
            return true;
        }   
    }
 
    /* down and to the right */
    if (tmpColumn <=4 && tmpRow >=4){
        if (tmpBoard[tmpColumn+1][tmpRow-1] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow-2] === tmpPlayer && tmpBoard[tmpColumn+3][tmpRow-3] === tmpPlayer){
            return true;
        }   
    }
   
/*
###o
##o#
#o##
o###
*/
 
    /* up and to the right */
    if (tmpColumn <= 4 && tmpRow <= 3){
        if (tmpBoard[tmpColumn+1][tmpRow+1] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow+2] === tmpPlayer && tmpBoard[tmpColumn+3][tmpRow+3] === tmpPlayer){
            return true;
        }
    }
 
    /* almost up and to the right */
    if (tmpColumn <= 5 && tmpRow <= 4 && tmpColumn >=2 && tmpRow >=2){
        if (tmpBoard[tmpColumn+1][tmpRow+1] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow+2] === tmpPlayer && tmpBoard[tmpColumn-1][tmpRow-1] === tmpPlayer){
            return true;
        }
    }
 
    /* almost down and to the left */
    if (tmpColumn >=3 && tmpRow >=3 && tmpColumn <= 6 && tmpRow <= 5){
        if (tmpBoard[tmpColumn-1][tmpRow-1] === tmpPlayer && tmpBoard[tmpColumn-2][tmpRow-2] === tmpPlayer && tmpBoard[tmpColumn+1][tmpRow+1] === tmpPlayer){
            return true;
        }   
    }
 
    /* down and to the left */
    if (tmpColumn >=4 && tmpRow >=4){
        if (tmpBoard[tmpColumn-1][tmpRow-1] === tmpPlayer && tmpBoard[tmpColumn-2][tmpRow-2] === tmpPlayer && tmpBoard[tmpColumn-3][tmpRow-3] === tmpPlayer){
            return true;
        }   
    }
   
/*
####
oooo
####
####
*/
 
    /* left */
    if (tmpColumn >=4){
        if (tmpBoard[tmpColumn-1][tmpRow] === tmpPlayer && tmpBoard[tmpColumn-2][tmpRow] === tmpPlayer && tmpBoard[tmpColumn-3][tmpRow] === tmpPlayer){
            return true;
        }   
    }
 
    /* almost left ##*#  */
    if (tmpColumn >=3 && tmpColumn <=6){
        if (tmpBoard[tmpColumn-2][tmpRow] === tmpPlayer && tmpBoard[tmpColumn-1][tmpRow] === tmpPlayer && tmpBoard[tmpColumn+1][tmpRow] === tmpPlayer){
            return true;
        }
    }
 
    /* almost right #*##  */
    if (tmpColumn >=2 && tmpColumn <=5){
        if (tmpBoard[tmpColumn-1][tmpRow] === tmpPlayer && tmpBoard[tmpColumn+1][tmpRow] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow] === tmpPlayer){
            return true;
        }
    }
 
    /* right */
    if (tmpColumn <=4){
        if (tmpBoard[tmpColumn+1][tmpRow] === tmpPlayer && tmpBoard[tmpColumn+2][tmpRow] === tmpPlayer && tmpBoard[tmpColumn+3][tmpRow] === tmpPlayer){
            return true;
        }   
    }
 
/*
##o##
##o##
##o##
##o##
*/
 
    /* straight down */
    if (tmpRow >= 4){
        if (tmpBoard[tmpColumn][tmpRow-1] === tmpPlayer && tmpBoard[tmpColumn][tmpRow-2] === tmpPlayer && tmpBoard[tmpColumn][tmpRow-3] === tmpPlayer){
            return true;

        }
	}

}
