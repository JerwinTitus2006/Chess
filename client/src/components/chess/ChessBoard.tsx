import React, { useState, useEffect } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { motion, AnimatePresence } from 'framer-motion';
import { ChessBoardProps, Move } from '@/types';
import { useGameStore } from '@store/gameStore';
import { useUIStore } from '@store/uiStore';

const ChessBoard: React.FC<ChessBoardProps> = ({
  game,
  onMove,
  orientation = 'white',
  showCoordinates = true,
  showLastMove = true,
  showLegalMoves = true,
  disabled = false,
  evaluation,
}) => {
  const { theme } = useUIStore();
  const [chess] = useState(new Chess(game.fen));
  const [rightClickedSquares, setRightClickedSquares] = useState({});
  const [moveFrom, setMoveFrom] = useState('');
  const [moveTo, setMoveTo] = useState(null);
  const [optionSquares, setOptionSquares] = useState({});
  const [showPromotionDialog, setShowPromotionDialog] = useState(false);
  const [pendingMove, setPendingMove] = useState(null);

  // Update chess instance when game changes
  useEffect(() => {
    chess.load(game.fen);
  }, [game.fen, chess]);

  // Handle piece drop
  const onPieceDrop = (sourceSquare: string, targetSquare: string, piece: string) => {
    if (disabled) return false;

    try {
      // Check if move requires promotion
      const moves = chess.moves({ square: sourceSquare, verbose: true });
      const moveInfo = moves.find((m: any) => m.to === targetSquare);
      
      if (moveInfo && moveInfo.promotion) {
        // Show promotion dialog
        setPendingMove({ from: sourceSquare, to: targetSquare, piece });
        setShowPromotionDialog(true);
        return false; // Prevent the move for now
      }

      // Make the move
      const move = chess.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q', // Default to queen for non-promotion moves
      });

      if (move) {
        const moveObj: Move = {
          id: Math.random().toString(36).substr(2, 9),
          san: move.san,
          uci: `${move.from}${move.to}${move.promotion || ''}`,
          fen: chess.fen(),
          timestamp: Date.now(),
          timeSpent: 0,
          isCapture: !!move.captured,
          isCheck: chess.inCheck(),
          isCheckmate: chess.isCheckmate(),
          promotion: move.promotion,
        };

        onMove(moveObj);
        setMoveFrom('');
        setOptionSquares({});
        return true;
      }
    } catch (error) {
      console.error('Invalid move:', error);
    }

    return false;
  };

  // Handle piece selection
  const onSquareClick = (square: string) => {
    if (disabled) return;

    setRightClickedSquares({});

    if (!moveFrom) {
      // First click - select piece
      const piece = chess.get(square);
      if (piece && piece.color === chess.turn()) {
        setMoveFrom(square);
        
        if (showLegalMoves) {
          const moves = chess.moves({ square, verbose: true });
          const newOptionSquares = moves.reduce((acc: any, move: any) => {
            acc[move.to] = {
              background: 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
              borderRadius: '50%',
            };
            return acc;
          }, {});
          
          newOptionSquares[square] = {
            background: 'rgba(255, 255, 0, 0.4)',
          };
          
          setOptionSquares(newOptionSquares);
        }
      }
    } else {
      // Second click - attempt move
      const success = onPieceDrop(moveFrom, square, '');
      
      if (!success) {
        // If move failed, try to select new piece
        const piece = chess.get(square);
        if (piece && piece.color === chess.turn()) {
          setMoveFrom(square);
          
          if (showLegalMoves) {
            const moves = chess.moves({ square, verbose: true });
            const newOptionSquares = moves.reduce((acc: any, move: any) => {
              acc[move.to] = {
                background: 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
                borderRadius: '50%',
              };
              return acc;
            }, {});
            
            newOptionSquares[square] = {
              background: 'rgba(255, 255, 0, 0.4)',
            };
            
            setOptionSquares(newOptionSquares);
          }
        } else {
          setMoveFrom('');
          setOptionSquares({});
        }
      }
    }
  };

  // Handle right click for drawing arrows/highlighting squares
  const onSquareRightClick = (square: string) => {
    const color = '#ff6b6b';
    setRightClickedSquares((prev: any) => ({
      ...prev,
      [square]: prev[square] ? undefined : { backgroundColor: color },
    }));
  };

  // Handle promotion piece selection
  const handlePromotion = (promotionPiece: string) => {
    if (!pendingMove) return;

    try {
      const move = chess.move({
        from: pendingMove.from,
        to: pendingMove.to,
        promotion: promotionPiece,
      });

      if (move) {
        const moveObj: Move = {
          id: Math.random().toString(36).substr(2, 9),
          san: move.san,
          uci: `${move.from}${move.to}${move.promotion}`,
          fen: chess.fen(),
          timestamp: Date.now(),
          timeSpent: 0,
          isCapture: !!move.captured,
          isCheck: chess.inCheck(),
          isCheckmate: chess.isCheckmate(),
          promotion: move.promotion,
        };

        onMove(moveObj);
      }
    } catch (error) {
      console.error('Promotion move failed:', error);
    }

    setShowPromotionDialog(false);
    setPendingMove(null);
    setMoveFrom('');
    setOptionSquares({});
  };

  // Get last move squares for highlighting
  const getLastMoveSquares = () => {
    if (!showLastMove || game.moves.length === 0) return {};
    
    const lastMove = game.moves[game.moves.length - 1];
    const moveMatch = lastMove.uci.match(/([a-h][1-8])([a-h][1-8])/);
    
    if (moveMatch) {
      return {
        [moveMatch[1]]: { backgroundColor: 'rgba(155, 199, 0, 0.41)' },
        [moveMatch[2]]: { backgroundColor: 'rgba(155, 199, 0, 0.41)' },
      };
    }
    
    return {};
  };

  // Combine all square styles
  const customSquareStyles = {
    ...getLastMoveSquares(),
    ...optionSquares,
    ...rightClickedSquares,
  };

  return (
    <div className="chess-board relative">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="relative"
      >
        <Chessboard
          id="chess-board"
          position={game.fen}
          onPieceDrop={onPieceDrop}
          onSquareClick={onSquareClick}
          onSquareRightClick={onSquareRightClick}
          boardOrientation={orientation}
          customSquareStyles={customSquareStyles}
          customBoardStyle={{
            borderRadius: '4px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
          customLightSquareStyle={{
            backgroundColor: theme.chess.lightSquare,
          }}
          customDarkSquareStyle={{
            backgroundColor: theme.chess.darkSquare,
          }}
          customDropSquareStyle={{
            boxShadow: 'inset 0 0 1px 4px rgba(100, 111, 64, 0.75)',
          }}
          showBoardNotation={showCoordinates}
          arePiecesDraggable={!disabled}
          animationDuration={200}
        />

        {/* Evaluation Bar */}
        {evaluation && (
          <div className="absolute top-0 -left-8 w-6 h-full bg-gray-800 rounded">
            <motion.div
              className="bg-white rounded transition-all duration-300"
              style={{
                height: `${Math.max(5, Math.min(95, 50 + evaluation.evaluation * 5))}%`,
              }}
              initial={{ height: '50%' }}
              animate={{
                height: `${Math.max(5, Math.min(95, 50 + evaluation.evaluation * 5))}%`,
              }}
            />
          </div>
        )}
      </motion.div>

      {/* Promotion Dialog */}
      <AnimatePresence>
        {showPromotionDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white rounded-lg p-6 shadow-xl"
            >
              <h3 className="text-lg font-semibold mb-4">Choose Promotion Piece</h3>
              <div className="flex space-x-4">
                {['q', 'r', 'b', 'n'].map((piece) => (
                  <button
                    key={piece}
                    onClick={() => handlePromotion(piece)}
                    className="w-16 h-16 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center text-3xl transition-colors"
                  >
                    {piece === 'q' && '♕'}
                    {piece === 'r' && '♖'}
                    {piece === 'b' && '♗'}
                    {piece === 'n' && '♘'}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChessBoard;