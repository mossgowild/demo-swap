// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Test.sol";
import "./TestToken.sol";

/**
 * @title TestToken 单元测试
 * @dev 使用 Foundry 风格测试 TestToken 合约
 */
contract TestTokenTest is Test {
    TestToken public token;
    address public deployer = address(this);
    address public user1 = address(0x1);
    address public user2 = address(0x2);

    uint256 constant INITIAL_SUPPLY = 1000000;
    uint8 constant DECIMALS = 18;

    function setUp() public {
        token = new TestToken("Test Token", "TEST", INITIAL_SUPPLY, DECIMALS);
    }

    function test_InitialSupply() public view {
        uint256 expectedSupply = INITIAL_SUPPLY * 10 ** DECIMALS;
        assertEq(token.totalSupply(), expectedSupply);
        assertEq(token.balanceOf(deployer), expectedSupply);
    }

    function test_Metadata() public view {
        assertEq(token.name(), "Test Token");
        assertEq(token.symbol(), "TEST");
        assertEq(token.decimals(), DECIMALS);
    }

    function test_Transfer() public {
        uint256 amount = 1000 * 10 ** DECIMALS;
        token.transfer(user1, amount);
        
        assertEq(token.balanceOf(user1), amount);
        assertEq(token.balanceOf(deployer), token.totalSupply() - amount);
    }

    function test_Approve() public {
        uint256 amount = 500 * 10 ** DECIMALS;
        token.approve(user1, amount);
        
        assertEq(token.allowance(deployer, user1), amount);
    }

    function test_TransferFrom() public {
        uint256 amount = 200 * 10 ** DECIMALS;
        token.approve(user1, amount);
        
        vm.prank(user1);
        token.transferFrom(deployer, user2, amount);
        
        assertEq(token.balanceOf(user2), amount);
        assertEq(token.allowance(deployer, user1), 0);
    }

    function test_Mint() public {
        uint256 mintAmount = 5000 * 10 ** DECIMALS;
        uint256 balanceBefore = token.balanceOf(user1);
        
        token.mint(user1, mintAmount);
        
        assertEq(token.balanceOf(user1), balanceBefore + mintAmount);
    }

    function test_DifferentDecimals() public {
        TestToken token6 = new TestToken("USDC Mock", "USDC", 1000000, 6);
        
        assertEq(token6.decimals(), 6);
        assertEq(token6.totalSupply(), 1000000 * 10 ** 6);
    }
}
