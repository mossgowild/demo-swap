// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "./WETH9.sol";

/**
 * @title WETH9 单元测试
 * @dev 使用 Foundry 风格测试 WETH9 合约
 */
contract WETH9Test is Test {
    WETH9 public weth;
    address public user1 = address(0x1);
    address public user2 = address(0x2);

    function setUp() public {
        weth = new WETH9();
        vm.deal(user1, 100 ether);
        vm.deal(user2, 100 ether);
    }

    function test_Metadata() public view {
        assertEq(weth.name(), "Wrapped Ether");
        assertEq(weth.symbol(), "WETH");
        assertEq(weth.decimals(), 18);
    }

    function test_Deposit() public {
        uint256 depositAmount = 10 ether;
        
        vm.prank(user1);
        weth.deposit{value: depositAmount}();
        
        assertEq(weth.balanceOf(user1), depositAmount);
        assertEq(weth.totalSupply(), depositAmount);
    }

    function test_DepositViaReceive() public {
        uint256 depositAmount = 5 ether;
        
        vm.prank(user1);
        (bool success, ) = address(weth).call{value: depositAmount}("");
        
        assertTrue(success);
        assertEq(weth.balanceOf(user1), depositAmount);
    }

    function test_Withdraw() public {
        uint256 depositAmount = 10 ether;
        uint256 withdrawAmount = 4 ether;
        
        vm.startPrank(user1);
        weth.deposit{value: depositAmount}();
        
        uint256 ethBalanceBefore = user1.balance;
        weth.withdraw(withdrawAmount);
        
        assertEq(weth.balanceOf(user1), depositAmount - withdrawAmount);
        assertEq(user1.balance, ethBalanceBefore + withdrawAmount);
        vm.stopPrank();
    }

    function test_WithdrawInsufficientBalance() public {
        vm.prank(user1);
        weth.deposit{value: 1 ether}();
        
        vm.prank(user1);
        vm.expectRevert("WETH9: insufficient balance");
        weth.withdraw(2 ether);
    }

    function test_Transfer() public {
        vm.prank(user1);
        weth.deposit{value: 10 ether}();
        
        vm.prank(user1);
        bool success = weth.transfer(user2, 3 ether);
        
        assertTrue(success);
        assertEq(weth.balanceOf(user1), 7 ether);
        assertEq(weth.balanceOf(user2), 3 ether);
    }

    function test_Approve() public {
        vm.prank(user1);
        bool success = weth.approve(user2, 5 ether);
        
        assertTrue(success);
        assertEq(weth.allowance(user1, user2), 5 ether);
    }

    function test_TransferFrom() public {
        vm.prank(user1);
        weth.deposit{value: 10 ether}();
        
        vm.prank(user1);
        weth.approve(user2, 5 ether);
        
        vm.prank(user2);
        bool success = weth.transferFrom(user1, user2, 3 ether);
        
        assertTrue(success);
        assertEq(weth.balanceOf(user1), 7 ether);
        assertEq(weth.balanceOf(user2), 3 ether);
        assertEq(weth.allowance(user1, user2), 2 ether);
    }

    function test_TransferFromMaxAllowance() public {
        vm.prank(user1);
        weth.deposit{value: 10 ether}();
        
        vm.prank(user1);
        weth.approve(user2, type(uint256).max);
        
        vm.prank(user2);
        weth.transferFrom(user1, user2, 5 ether);
        
        // Max allowance 不应该减少
        assertEq(weth.allowance(user1, user2), type(uint256).max);
    }

    function test_TransferFromInsufficientAllowance() public {
        vm.prank(user1);
        weth.deposit{value: 10 ether}();
        
        vm.prank(user1);
        weth.approve(user2, 1 ether);
        
        vm.prank(user2);
        vm.expectRevert("WETH9: insufficient allowance");
        weth.transferFrom(user1, user2, 5 ether);
    }
}
